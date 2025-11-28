import { Injectable, Logger } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Injectable()
export class TenantDatabaseInitService {
    private readonly logger = new Logger(TenantDatabaseInitService.name);

    constructor(private readonly configService: ConfigService) {}

    /**
     * Initialize a new tenant database with:
     * 1. Schemas (admin, auth, user)
     * 2. RBAC tables
     * 3. Default roles and permissions
     * 4. Admin user
     */
    async initializeTenantDatabase(
        tenantId: string,
        dbName: string,
        dbUsername: string,
        dbPassword: string,
        adminUserData?: {
            email: string;
            password: string;
            firstName: string;
            middleName?: string;
            lastName: string;
            fullName: string;
            mobileNumber: string;
            userName: string;
        },
    ): Promise<void> {
        try {
            const schemaAdmin = this.configService.get<string>('DB_SCHEMA_ADMIN') || 'admin';
            const schemaAuth = this.configService.get<string>('DB_SCHEMA_AUTH') || 'auth';
            const schemaUser = this.configService.get<string>('DB_SCHEMA_USER') || 'user';

            // Create connection to tenant database
            const tenantDataSource = new DataSource({
                type: 'postgres',
                host: this.configService.get<string>('DB_HOST')!,
                port: parseInt(this.configService.get<string>('DB_PORT')!, 10),
                username: dbUsername,
                password: dbPassword,
                database: dbName,
                entities: [],
            });

            await tenantDataSource.initialize();
            this.logger.log(`✅ Connected to tenant database: ${dbName}`);

            try {
                // 1. Create schemas
                await this.createSchemas(tenantDataSource, schemaAdmin, schemaAuth, schemaUser);

                // 2. Create RBAC tables
                await this.createRbacTables(tenantDataSource, schemaUser);

                // 3. Insert default roles and permissions
                await this.insertDefaultRolesAndPermissions(tenantDataSource, schemaUser);

                // 4. Create admin user (if admin data is provided)
                if (adminUserData) {
                    await this.createAdminUser(tenantDataSource, schemaUser, adminUserData);
                    this.logger.log(`✅ Admin user created for tenant: ${adminUserData.email}`);
                } else {
                    this.logger.log(`ℹ️  Admin user not created - will be created via other APIs`);
                }

                this.logger.log(`✅ Tenant database ${dbName} initialized successfully`);
            } finally {
                await tenantDataSource.destroy();
            }
        } catch (error) {
            this.logger.error(
                `❌ Failed to initialize tenant database ${dbName}: ${error.message}`,
                error.stack,
            );
            throw new Error(`Tenant database initialization failed: ${error.message}`);
        }
    }

    private async createSchemas(
        dataSource: DataSource,
        schemaAdmin: string,
        schemaAuth: string,
        schemaUser: string,
    ): Promise<void> {
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAdmin}`);
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAuth}`);
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaUser}"`);
        this.logger.log(`✅ Schemas created: ${schemaAdmin}, ${schemaAuth}, ${schemaUser}`);
    }

    private async createRbacTables(dataSource: DataSource, schema: string): Promise<void> {
        // Drop existing RBAC tables to ensure clean state
        // Clean up any roles with null names before dropping
        try {
            await dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        } catch (e) {
            // Table might not exist, ignore
        }
        
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_roles" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."roles" CASCADE;`);
        
        // Create Roles table with NOT NULL constraint
        await dataSource.query(`
            CREATE TABLE "${schema}"."roles"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        
        // Add constraint to ensure name is never null (extra safety)
        // Drop constraint if it exists, then add it
        await dataSource.query(`
            ALTER TABLE "${schema}"."roles" 
            DROP CONSTRAINT IF EXISTS roles_name_not_null;
        `);
        await dataSource.query(`
            ALTER TABLE "${schema}"."roles" 
            ADD CONSTRAINT roles_name_not_null CHECK (name IS NOT NULL);
        `);

        // First, try to clean up any null values if table exists
        try {
            const tableExists = await dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [schema]);
            
            if (tableExists[0]?.exists) {
                // Delete permissions with null or empty names
                await dataSource.query(`
                    DELETE FROM "${schema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = '';
                `);
                this.logger.log(`🧹 Cleaned up invalid permissions from ${schema}.permissions`);
            }
        } catch (e) {
            // Table doesn't exist or other error, continue with creation
        }
        
        // Drop junction tables first (they depend on permissions)
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_permissions" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        
        // Drop permissions table (this will also drop the constraint)
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."permissions" CASCADE;`);
        
        // Create Permissions table with NOT NULL constraint enforced at table level
        // The NOT NULL on the column is sufficient, but we add CHECK for extra safety
        await dataSource.query(`
            CREATE TABLE "${schema}"."permissions"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        
        // Add CHECK constraint separately to avoid duplicate constraint error
        try {
            await dataSource.query(`
                ALTER TABLE "${schema}"."permissions" 
                ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
            `);
        } catch (e) {
            // Constraint might already exist (shouldn't happen with fresh table, but handle gracefully)
            if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                throw e;
            }
            this.logger.log(`ℹ️  Constraint already exists, skipping`);
        }

        // Create Role-Permissions junction table
        await dataSource.query(`
            CREATE TABLE "${schema}"."role_permissions"
            (
                role_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);

        // Create Users table
        await dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."users"
            (
                id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                first_name         VARCHAR(255),
                middle_name        VARCHAR(255),
                last_name          VARCHAR(255),
                full_name          VARCHAR(255) NOT NULL,
                password           VARCHAR(255),
                mobile_number      VARCHAR(50)  NOT NULL UNIQUE,
                user_name          VARCHAR(100) NOT NULL UNIQUE,
                email              VARCHAR(255) NOT NULL UNIQUE,
                is_active          BOOLEAN          DEFAULT true,
                is_deleted         BOOLEAN          DEFAULT false,
                is_first_login     BOOLEAN          DEFAULT true,
                password_changed_at TIMESTAMP,
                oauth_provider     VARCHAR(50),
                oauth_id           VARCHAR(255)
            );
        `);

        // Create User-Permissions junction table
        await dataSource.query(`
            CREATE TABLE "${schema}"."user_permissions"
            (
                user_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (user_id, permission_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);

        // Create User-Roles junction table
        await dataSource.query(`
            CREATE TABLE "${schema}"."user_roles"
            (
                user_id UUID NOT NULL,
                role_id UUID NOT NULL,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE
            );
        `);

        // Drop endpoint_permissions table if exists
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."endpoint_permissions" CASCADE;`);
        
        // Create Endpoint-Permissions table
        await dataSource.query(`
            CREATE TABLE "${schema}"."endpoint_permissions"
            (
                id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                method        VARCHAR(10) NOT NULL,
                endpoint      VARCHAR(500) NOT NULL,
                controller    VARCHAR(255) NOT NULL,
                action        VARCHAR(255) NOT NULL,
                permission_id UUID NOT NULL,
                description   TEXT,
                is_active     BOOLEAN DEFAULT true,
                created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE,
                UNIQUE(method, endpoint, controller, action)
            );
        `);

        this.logger.log(`✅ RBAC tables created in schema: ${schema}`);
    }

    private async insertDefaultRolesAndPermissions(
        dataSource: DataSource,
        schema: string,
    ): Promise<void> {
        // Clean up any existing roles with null names
        try {
            await dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        } catch (e) {
            // Ignore if table doesn't exist
        }
        
        // Insert ADMIN role - ensure name is valid
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('ADMIN', 'Administrator role with full access to tenant resources')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);

        // Insert STAFF role
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('STAFF', 'Staff role for regular employees with limited access')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);

        // Insert BUYER role (for customers who sign up)
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('BUYER', 'Buyer/Customer role for event attendees and purchasers')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);

        // Clean up any existing permissions with null names
        try {
            await dataSource.query(`DELETE FROM "${schema}"."permissions" WHERE name IS NULL;`);
        } catch (e) {
            // Ignore if table doesn't exist
        }
        
        // Insert default permissions - ensure all have valid names
        const permissions = [
            { name: 'CREATE', description: 'Permission to create resources' },
            { name: 'READ', description: 'Permission to read resources' },
            { name: 'UPDATE', description: 'Permission to update resources' },
            { name: 'DELETE', description: 'Permission to delete resources' },
            { name: 'MANAGE_USERS', description: 'Permission to manage users' },
            { name: 'MANAGE_ROLES', description: 'Permission to manage roles and permissions' },
            { name: 'MANAGE_PERMISSIONS', description: 'Permission to manage permissions' },
            { name: 'VIEW_USERS', description: 'Permission to view users' },
            { name: 'VIEW_ROLES', description: 'Permission to view roles and permissions' },
            { name: 'ALL', description: 'Full access to all operations' },
        ];

        for (const perm of permissions) {
            // Strict validation - name must be non-empty string
            if (!perm.name || typeof perm.name !== 'string' || perm.name.trim() === '') {
                this.logger.error(`❌ Skipping permission with invalid name: ${JSON.stringify(perm)}`);
                continue;
            }
            
            const trimmedName = perm.name.trim();
            
            await dataSource.query(
                `
                INSERT INTO "${schema}"."permissions" ("name", "description")
                VALUES ($1, $2)
                ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
            `,
                [trimmedName, perm.description || null],
            );
            
            this.logger.debug(`✅ Inserted/updated permission: ${trimmedName}`);
        }

        // Link ADMIN role to ALL permission
        await dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'ADMIN'
              AND p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);

        // Link STAFF role to basic permissions (READ, VIEW_USERS, VIEW_ROLES)
        await dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'STAFF'
              AND p.name IN ('READ', 'VIEW_USERS', 'VIEW_ROLES')
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);

        this.logger.log(`✅ Default roles and permissions inserted in schema: ${schema}`);
    }

    private async createAdminUser(
        dataSource: DataSource,
        schema: string,
        adminUserData: {
            email: string;
            password: string;
            firstName: string;
            middleName?: string;
            lastName: string;
            fullName: string;
            mobileNumber: string;
            userName: string;
        },
    ): Promise<void> {
        // Hash password
        const hashedPassword = await bcrypt.hash(adminUserData.password, 10);

        // Insert admin user (isFirstLogin = true, so they must change password on first login)
        const userResult = await dataSource.query(
            `
            INSERT INTO "${schema}"."users" 
            (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted, is_first_login, theme)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false, true, 'light')
            RETURNING id
        `,
            [
                adminUserData.firstName,
                adminUserData.middleName || null,
                adminUserData.lastName,
                adminUserData.fullName,
                adminUserData.mobileNumber,
                adminUserData.userName,
                adminUserData.email,
                hashedPassword,
            ],
        );

        const userId = userResult[0].id;

        // Link user to ADMIN role
        await dataSource.query(
            `
            INSERT INTO "${schema}"."user_roles" ("user_id", "role_id")
            SELECT $1, r.id
            FROM "${schema}"."roles" r
            WHERE r.name = 'ADMIN'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_roles"
                  WHERE user_id = $1 AND role_id = r.id
              );
        `,
            [userId],
        );

        // Link user to ALL permission (via role, but also direct for flexibility)
        await dataSource.query(
            `
            INSERT INTO "${schema}"."user_permissions" ("user_id", "permission_id")
            SELECT $1, p.id
            FROM "${schema}"."permissions" p
            WHERE p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_permissions"
                  WHERE user_id = $1 AND permission_id = p.id
              );
        `,
            [userId],
        );

        this.logger.log(`✅ Admin user created: ${adminUserData.email}`);
    }
}

