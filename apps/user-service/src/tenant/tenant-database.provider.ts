import {DataSource, DataSourceOptions} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import {User} from '../entities/user.entity';
import * as bcrypt from 'bcrypt';
import {Role} from "../entities/role.entity";
import {Permission} from "../entities/permission.entity";
import {EndpointPermission} from "../entities/endpoint-permission.entity";

const tenantConnections = new Map<string, DataSource>();
let masterConnection: DataSource | null = null;

export const createTenantConnection = (configService: ConfigService) => {
    return async (tenantId: string, schema: string = 'admin'): Promise<DataSource> => {
        const cacheKey = `${tenantId}-${schema}`;
        if (tenantConnections.has(cacheKey)) {
            const existing = tenantConnections.get(cacheKey)!;
            if (!existing.isInitialized) await existing.initialize();
            return existing;
        }

        // Check if this is the super admin tenant ID - use master database
        const superAdminTenantId = configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                                   configService.get<string>('superAdminTenantId') ||
                                   '9923a60e-1049-412c-a67c-386157b63ed8';
        
        if (tenantId === superAdminTenantId) {
            // Super admin uses master database
            const masterConn = await getMasterConnection(configService);
            const userSchema = configService.get<string>('DB_SCHEMA_USER') || 'user';
            
            // Create a new DataSource for the user schema in master database
        const options: DataSourceOptions = {
            type: 'postgres',
            host: configService.get<string>('DB_HOST', {infer: true})!,
            port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
            username: configService.get<string>('DB_USERNAME', {infer: true})!,
            password: configService.get<string>('DB_PASSWORD', {infer: true})!,
            database: configService.get<string>('DB_NAME', {infer: true})!,
            schema: schema === 'user' ? userSchema : schema,
            entities: [User, Role, Permission, EndpointPermission],
            synchronize: false, // Disable synchronize - tables are managed by admin-service
        };

        const dataSource = new DataSource(options);
        
        // Ensure schema exists BEFORE initializing
        if (schema === 'user' && userSchema && userSchema !== 'public') {
            // Create a temporary connection to create schema
            const tempConn = new DataSource({
                ...options,
                entities: [],
            });
            await tempConn.initialize();
            await tempConn.query(`CREATE SCHEMA IF NOT EXISTS "${userSchema}"`);
            await tempConn.destroy();
        }
        
        await dataSource.initialize();

        // 🔹 Automatically add theme column to users table if it doesn't exist
        try {
            const themeColumnExists = await dataSource.query(`
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = $1 
                AND table_name = 'users' 
                AND column_name = 'theme';
            `, [userSchema]);
            
            if (themeColumnExists.length === 0) {
                console.log(`📝 Adding theme column to "${userSchema}"."users" table...`);
                await dataSource.query(`
                    ALTER TABLE "${userSchema}"."users" 
                    ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                `);
                console.log(`✅ Theme column added successfully`);
                
                // Update existing users to have 'light' theme
                await dataSource.query(`
                    UPDATE "${userSchema}"."users" 
                    SET theme = 'light' 
                    WHERE theme IS NULL OR theme = '';
                `);
            }
        } catch (error) {
            // Log but don't fail - column might already exist or table might not exist yet
            if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                console.log(`ℹ️  Theme column check: ${error.message}`);
            }
        }

        // Clean up any permissions with null names BEFORE any operations
        // This prevents "column contains null values" error
        try {
            const tableExists = await dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [userSchema]);
            
            if (tableExists[0]?.exists) {
                // Drop constraint temporarily to allow cleanup
                try {
                    await dataSource.query(`
                        ALTER TABLE "${userSchema}"."permissions" 
                        DROP CONSTRAINT IF EXISTS permissions_name_not_null;
                    `);
                } catch (e) {
                    // Ignore if constraint doesn't exist
                }
                
                // Delete null/empty permissions
                const deleteResult = await dataSource.query(`
                    DELETE FROM "${userSchema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(COALESCE(name, '')) = '';
                `);
                
                if (deleteResult && deleteResult.length > 0) {
                    console.log(`🧹 Cleaned up ${deleteResult.length} invalid permissions`);
                }
                
                // Remove orphaned references
                await dataSource.query(`
                    DELETE FROM "${userSchema}"."user_permissions" 
                    WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                `);
                
                await dataSource.query(`
                    DELETE FROM "${userSchema}"."role_permissions" 
                    WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                `);
                
                // Re-add constraint if table has data
                try {
                    await dataSource.query(`
                        ALTER TABLE "${userSchema}"."permissions" 
                        ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
                    `);
                } catch (e) {
                    if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                        // Only log, don't fail - constraint might already exist
                        console.log(`ℹ️  Constraint already exists or table is empty`);
                    }
                }
            }
        } catch (e) {
            // Log but don't fail - table might not exist yet
            console.log(`ℹ️  Cleanup skipped: ${e.message}`);
        }

            tenantConnections.set(cacheKey, dataSource);
            return dataSource;
        }

        const tenantInfo = await getTenantInfoFromMasterDB(tenantId, configService);
        if (!tenantInfo) {
            throw new Error(`Tenant with ID ${tenantId} not found in master database`);
        }
        
        // Status check is done in getTenantInfoFromMasterDB

        const options: DataSourceOptions = {
            type: 'postgres',
            host: configService.get<string>('DB_HOST', {infer: true})!,
            port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
            username: tenantInfo.db_username,
            password: tenantInfo.db_password,
            database: tenantInfo.db_name,
            schema,
            entities: [User, Role, Permission, EndpointPermission],
            synchronize: false, // Disable synchronize - tables are managed by admin-service
        };

        try {
            const dataSource = new DataSource(options);
            
            // Ensure user schema exists BEFORE initializing
            const userSchema = configService.get<string>('DB_SCHEMA_USER')!;
            if (userSchema && userSchema !== 'public') {
                // Create a temporary connection to create schema
                const tempConn = new DataSource({
                    ...options,
                    entities: [],
                });
                await tempConn.initialize();
                await tempConn.query(`CREATE SCHEMA IF NOT EXISTS "${userSchema}"`);
                await tempConn.destroy();
            }
            
            await dataSource.initialize();

            // 🔹 Automatically add theme column to users table if it doesn't exist
            try {
                const userSchema = configService.get<string>('DB_SCHEMA_USER') || 'user';
                const themeColumnExists = await dataSource.query(`
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_schema = $1 
                    AND table_name = 'users' 
                    AND column_name = 'theme';
                `, [userSchema]);
                
                if (themeColumnExists.length === 0) {
                    console.log(`📝 Adding theme column to "${userSchema}"."users" table for tenant ${tenantId}...`);
                    await dataSource.query(`
                        ALTER TABLE "${userSchema}"."users" 
                        ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                    `);
                    console.log(`✅ Theme column added successfully for tenant ${tenantId}`);
                    
                    // Update existing users to have 'light' theme
                    await dataSource.query(`
                        UPDATE "${userSchema}"."users" 
                        SET theme = 'light' 
                        WHERE theme IS NULL OR theme = '';
                    `);
                }
            } catch (error) {
                // Log but don't fail - column might already exist or table might not exist yet
                if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                    console.log(`ℹ️  Theme column check for tenant ${tenantId}: ${error.message}`);
                }
            }

            // Clean up any permissions with null names BEFORE any operations
            try {
                const tableExists = await dataSource.query(`
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = $1 
                        AND table_name = 'permissions'
                    );
                `, [userSchema]);
                
                if (tableExists[0]?.exists) {
                    // Drop constraint temporarily to allow cleanup
                    try {
                        await dataSource.query(`
                            ALTER TABLE "${userSchema}"."permissions" 
                            DROP CONSTRAINT IF EXISTS permissions_name_not_null;
                        `);
                    } catch (e) {
                        // Ignore if constraint doesn't exist
                    }
                    
                    // Delete null/empty permissions
                    const deleteResult = await dataSource.query(`
                        DELETE FROM "${userSchema}"."permissions" 
                        WHERE name IS NULL OR name = '' OR TRIM(COALESCE(name, '')) = '';
                    `);
                    
                    if (deleteResult && deleteResult.length > 0) {
                        console.log(`🧹 Cleaned up ${deleteResult.length} invalid permissions from tenant ${tenantId}`);
                    }
                    
                    // Remove orphaned references
                    await dataSource.query(`
                        DELETE FROM "${userSchema}"."user_permissions" 
                        WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                    `);
                    
                    await dataSource.query(`
                        DELETE FROM "${userSchema}"."role_permissions" 
                        WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                    `);
                    
                    // Re-add constraint
                    try {
                        await dataSource.query(`
                            ALTER TABLE "${userSchema}"."permissions" 
                            ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
                        `);
                    } catch (e) {
                        if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                            console.log(`ℹ️  Constraint already exists or table is empty`);
                        }
                    }
                }
            } catch (e) {
                // Log but don't fail - table might not exist yet
                console.log(`ℹ️  Cleanup skipped for tenant ${tenantId}: ${e.message}`);
            }

            tenantConnections.set(cacheKey, dataSource);
            return dataSource;
        } catch (error) {
            throw new Error(
                `Failed to connect to tenant database ${tenantInfo.db_name}: ${error.message}`
            );
        }
    };
};

/**
 * Close all tenant database connections gracefully
 * This should be called during application shutdown
 */
export async function closeAllConnections(): Promise<void> {
    const logger = console;
    logger.log('🔄 Closing all tenant database connections...');
    
    // Close all tenant connections
    let closedCount = 0;
    for (const [key, connection] of tenantConnections.entries()) {
        try {
            if (connection && connection.isInitialized) {
                await connection.destroy();
                closedCount++;
                logger.log(`✅ Closed tenant connection: ${key}`);
            }
        } catch (error) {
            logger.error(`❌ Error closing tenant connection ${key}: ${error.message}`);
        }
    }
    tenantConnections.clear();
    
    // Close master connection
    if (masterConnection && masterConnection.isInitialized) {
        try {
            await masterConnection.destroy();
            masterConnection = null;
            logger.log('✅ Closed master database connection');
        } catch (error) {
            logger.error(`❌ Error closing master connection: ${error.message}`);
        }
    }
    
    logger.log(`✅ Closed ${closedCount} tenant connection(s) and master connection`);
}


async function getMasterConnection(configService: ConfigService): Promise<DataSource> {
    if (masterConnection && masterConnection.isInitialized) return masterConnection;

    const options: DataSourceOptions = {
        type: configService.get<string>('DB_TYPE', {infer: true})! as any,
        host: configService.get<string>('DB_HOST', {infer: true})!,
        port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
        username: configService.get<string>('DB_USERNAME', {infer: true})!,
        password: configService.get<string>('DB_PASSWORD', {infer: true})!,
        database: configService.get<string>('DB_NAME', {infer: true})!,
        schema: configService.get<string>('DB_SCHEMA_ADMIN', {infer: true})!,
        entities: [],
    };

    masterConnection = new DataSource(options);
    await masterConnection.initialize();
    return masterConnection;
}

interface TenantInfo {
    db_name: string;
    db_username: string;
    db_password: string;
    schemas: Record<'user' | 'auth' | 'admin', string>;
    status: string;
}

async function getTenantInfoFromMasterDB(tenantId: string, configService: ConfigService,): Promise<TenantInfo | null> {
    const masterConn = await getMasterConnection(configService);

    const result = await masterConn.query(`SELECT db_name, db_username, db_password, schemas, status, is_deleted
                                           FROM admin.tenants
                                           WHERE id = $1`, [tenantId],);

    if (result.length === 0) return null;

    const tenant = result[0];
    
    // Check if tenant is deleted
    if (tenant.is_deleted === true) {
        throw new Error(`Tenant has been deleted. Please contact administrator.`);
    }
    
    // Check if tenant is active
    if (tenant.status !== 'ACTIVE') {
        throw new Error(`Tenant is suspended (status: ${tenant.status}). Please contact administrator.`);
    }
    
    return {
        db_name: tenant.db_name,
        db_username: tenant.db_username,
        db_password: tenant.db_password,
        schemas: tenant.schemas,
        status: tenant.status,
    };
}