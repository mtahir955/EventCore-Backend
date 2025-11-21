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
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."roles"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        this.logger.log(`✅ Roles table created in schema: ${schema}`);
    }

    private async createPermissionsTable(schema: string): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."permissions"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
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
                oauth_id           VARCHAR(255)
            );
        `);
        this.logger.log(`✅ Users table created in schema: ${schema}`);
    }

    private async createUserPermissionsTable(schema: string): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."user_permissions"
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
            CREATE TABLE IF NOT EXISTS "${schema}"."user_roles"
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
        // Insert SUPER_ADMIN role
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('SUPER_ADMIN', 'Super Administrator with full system access')
            ON CONFLICT (name) DO NOTHING;
        `);

        // Insert BUYER role (for customers who sign up)
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('BUYER', 'Buyer/Customer role for event attendees and purchasers')
            ON CONFLICT (name) DO NOTHING;
        `);

        // Insert default permissions
        const permissions = [
            { name: 'CREATE', description: 'Permission to create resources' },
            { name: 'READ', description: 'Permission to read resources' },
            { name: 'UPDATE', description: 'Permission to update resources' },
            { name: 'DELETE', description: 'Permission to delete resources' },
            { name: 'ALL', description: 'Full access to all operations' },
        ];

        for (const perm of permissions) {
            // Use ON CONFLICT to handle duplicates - simpler and avoids type inference issues
            await this.dataSource.query(`
                INSERT INTO "${schema}"."permissions" ("name", "description")
                VALUES ($1, $2)
                ON CONFLICT (name) DO NOTHING;
            `, [perm.name, perm.description]);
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

