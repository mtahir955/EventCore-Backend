import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RbacService {
    private readonly logger = new Logger(RbacService.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Ensures RBAC tables and default roles/permissions are created
     */
    async ensureRBAC(): Promise<void> {
        try {
            const schemaUser = this.configService.get<string>('DB_SCHEMA_USER');
            if (!schemaUser) {
                throw new Error('DB_SCHEMA_USER configuration is missing');
            }

            // Create Roles table
            await this.createRolesTable(schemaUser);

            // Create Permissions table
            await this.createPermissionsTable(schemaUser);

            // Create Role-Permissions junction table
            await this.createRolePermissionsTable(schemaUser);

            // Create Users table (if not exists)
            await this.createUsersTable(schemaUser);

            // Create User-Permissions junction table
            await this.createUserPermissionsTable(schemaUser);

            // Create User-Roles junction table
            await this.createUserRolesTable(schemaUser);

            // Insert default roles and permissions
            await this.insertDefaultRolesAndPermissions(schemaUser);

            this.logger.log('✅ RBAC tables and default roles/permissions initialized successfully');
        } catch (error) {
            this.logger.error(`❌ Failed to initialize RBAC: ${error.message}`, error.stack);
            throw new Error(`RBAC initialization failed: ${error.message}`);
        }
    }

    private async createRolesTable(schema: string): Promise<void> {
        // Drop table if it exists to ensure clean state (development only)
        // Clean up any roles with null names before dropping (only if table exists)
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        } catch (e) {
            // Table doesn't exist, ignore
        }
        
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_roles" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."roles" CASCADE;`);
        
        // Create Roles table with NOT NULL constraint
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."roles"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        
        // Add constraint to ensure name is never null (extra safety)
        // Drop constraint if it exists, then add it
        try {
            await this.dataSource.query(`
                ALTER TABLE "${schema}"."roles" 
                DROP CONSTRAINT IF EXISTS roles_name_not_null;
            `);
            await this.dataSource.query(`
                ALTER TABLE "${schema}"."roles" 
                ADD CONSTRAINT roles_name_not_null CHECK (name IS NOT NULL);
            `);
        } catch (e) {
            // Constraint might already exist, ignore duplicate errors
            if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                throw e;
            }
            this.logger.log(`ℹ️  Roles constraint already exists, skipping`);
        }
        
        this.logger.log(`✅ Roles table created in schema: ${schema}`);
    }

    private async createPermissionsTable(schema: string): Promise<void> {
        // First, try to clean up any null values if table exists
        try {
            // Check if table exists and clean up nulls
            const tableExists = await this.dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [schema]);
            
            if (tableExists[0]?.exists) {
                // Delete permissions with null or empty names
                await this.dataSource.query(`
                    DELETE FROM "${schema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = '';
                `);
                this.logger.log(`🧹 Cleaned up invalid permissions from ${schema}.permissions`);
            }
        } catch (e) {
            // Table doesn't exist or other error, continue with creation
            this.logger.log(`ℹ️  Permissions table doesn't exist yet, will create fresh`);
        }
        
        // Drop junction tables first (they depend on permissions)
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_permissions" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        
        // Drop permissions table (this will also drop the constraint)
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."permissions" CASCADE;`);
        
        // Create Permissions table with NOT NULL constraint enforced at table level
        // The NOT NULL on the column is sufficient, but we add CHECK for extra safety
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."permissions"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        
        // Add CHECK constraint separately to avoid duplicate constraint error
        // Only add if it doesn't exist (though table was just created, so it shouldn't)
        try {
            await this.dataSource.query(`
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
        
        this.logger.log(`✅ Permissions table created in schema: ${schema}`);
    }

    private async createRolePermissionsTable(schema: string): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."role_permissions"
            (
                role_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ Role-Permissions junction table created in schema: ${schema}`);
    }

    private async createUsersTable(schema: string): Promise<void> {
        await this.dataSource.query(`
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
                oauth_id           VARCHAR(255),
                theme              VARCHAR(255)     DEFAULT 'light' NOT NULL
            );
        `);
        
        // Ensure theme column exists (for existing tables)
        try {
            const themeColumnExists = await this.dataSource.query(`
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = $1 
                AND table_name = 'users' 
                AND column_name = 'theme';
            `, [schema]);
            
            if (themeColumnExists.length === 0) {
                this.logger.log(`📝 Adding theme column to "${schema}"."users" table...`);
                await this.dataSource.query(`
                    ALTER TABLE "${schema}"."users" 
                    ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                `);
                this.logger.log(`✅ Theme column added successfully`);
                
                // Update existing users to have 'light' theme
                await this.dataSource.query(`
                    UPDATE "${schema}"."users" 
                    SET theme = 'light' 
                    WHERE theme IS NULL OR theme = '';
                `);
            }
        } catch (error) {
            // Log but don't fail - column might already exist or table might not exist yet
            if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                this.logger.log(`ℹ️  Theme column check: ${error.message}`);
            }
        }
        
        this.logger.log(`✅ Users table created in schema: ${schema}`);
    }

    private async createUserPermissionsTable(schema: string): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."user_permissions"
            (
                user_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (user_id, permission_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ User-Permissions junction table created in schema: ${schema}`);
    }

    private async createUserRolesTable(schema: string): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."user_roles"
            (
                user_id UUID NOT NULL,
                role_id UUID NOT NULL,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ User-Roles junction table created in schema: ${schema}`);
    }

    private async insertDefaultRolesAndPermissions(schema: string): Promise<void> {
        // Clean up any existing permissions with null names
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."permissions" WHERE name IS NULL;`);
        } catch (e) {
            // Ignore if table doesn't exist
        }
        
        // Clean up any existing roles with null names
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        } catch (e) {
            // Ignore if table doesn't exist
        }
        
        // Insert SUPER_ADMIN role - ensure name is valid
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('SUPER_ADMIN', 'Super Administrator with full system access')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);

        // Insert BUYER role (for customers who sign up)
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('BUYER', 'Buyer/Customer role for event attendees and purchasers')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);

        // Insert default permissions - ensure all have valid names
        const permissions = [
            { name: 'CREATE', description: 'Permission to create resources' },
            { name: 'READ', description: 'Permission to read resources' },
            { name: 'UPDATE', description: 'Permission to update resources' },
            { name: 'DELETE', description: 'Permission to delete resources' },
            { name: 'ALL', description: 'Full access to all operations' },
        ];

        for (const perm of permissions) {
            // Strict validation - name must be non-empty string
            if (!perm.name || typeof perm.name !== 'string' || perm.name.trim() === '') {
                this.logger.error(`❌ Skipping permission with invalid name: ${JSON.stringify(perm)}`);
                continue;
            }
            
            const trimmedName = perm.name.trim();
            
            // Use ON CONFLICT to handle duplicates - simpler and avoids type inference issues
            await this.dataSource.query(`
                INSERT INTO "${schema}"."permissions" ("name", "description")
                VALUES ($1, $2)
                ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
            `, [trimmedName, perm.description || null]);
            
            this.logger.debug(`✅ Inserted/updated permission: ${trimmedName}`);
        }

        // Link SUPER_ADMIN role to ALL permission
        await this.dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'SUPER_ADMIN'
              AND p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);

        this.logger.log(`✅ Default roles and permissions inserted in schema: ${schema}`);
    }
}

