import {DataSource, DataSourceOptions} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import {AuthToken} from "../entities/auth.token";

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
            const authSchema = configService.get<string>('DB_SCHEMA_AUTH') || 'auth';
            
            // Create a new DataSource for the auth schema in master database
            const options: DataSourceOptions = {
                type: 'postgres',
                host: configService.get<string>('DB_HOST', {infer: true})!,
                port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
                username: configService.get<string>('DB_USERNAME', {infer: true})!,
                password: configService.get<string>('DB_PASSWORD', {infer: true})!,
                database: configService.get<string>('DB_NAME', {infer: true})!,
                schema: schema === 'auth' ? authSchema : schema,
                entities: [AuthToken],
                synchronize: true, // disable in production
            };

            const dataSource = new DataSource(options);
            await dataSource.initialize();
            
            // Ensure schema exists
            if (schema === 'auth' && authSchema && authSchema !== 'public') {
                await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${authSchema}"`);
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
            entities: [AuthToken],
            synchronize: true, // disable in production
        };

        try {
            const dataSource = new DataSource(options);
            await dataSource.initialize();
            
            // Ensure schema exists
            if (schema && schema !== 'public') {
                await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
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

interface TenantInfo {
    db_name: string;
    db_username: string;
    db_password: string;
    schemas: Record<'user' | 'auth' | 'admin', string>;
    status: string;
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