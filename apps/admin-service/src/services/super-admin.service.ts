import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

interface SuperAdminConfig {
    email: string;
    password: string;
    firstName: string;
    middleName: string;
    lastName: string;
    fullName: string;
    mobileNumber: string;
    userName: string;
}

@Injectable()
export class SuperAdminService {
    private readonly logger = new Logger(SuperAdminService.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Ensures default super admin user exists
     */
    async ensureDefaultSuperAdmin(): Promise<void> {
        try {
            const schemaUser = this.configService.get<string>('DB_SCHEMA_USER');
            if (!schemaUser) {
                throw new Error('DB_SCHEMA_USER configuration is missing');
            }

            const superAdminConfig = this.getSuperAdminConfig();
            
            // Check if user already exists
            const existingUser = await this.dataSource.query(`
                SELECT id FROM "${schemaUser}"."users"
                WHERE email = $1
            `, [superAdminConfig.email]);

            if (existingUser.length > 0) {
                this.logger.log(`ℹ️  Super admin user already exists: ${superAdminConfig.email}`);
                return;
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(superAdminConfig.password, 10);

            // Insert user
            const userResult = await this.dataSource.query(`
                INSERT INTO "${schemaUser}"."users" 
                (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted)
                VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false)
                RETURNING id
            `, [
                superAdminConfig.firstName,
                superAdminConfig.middleName,
                superAdminConfig.lastName,
                superAdminConfig.fullName,
                superAdminConfig.mobileNumber,
                superAdminConfig.userName,
                superAdminConfig.email,
                hashedPassword,
            ]);

            const userId = userResult[0].id;

            // Link user to ALL permission
            await this.linkUserToPermission(schemaUser, userId, 'ALL');

            // Link user to SUPER_ADMIN role
            await this.linkUserToRole(schemaUser, userId, 'SUPER_ADMIN');

            this.logger.log(`✅ Super admin user created successfully: ${superAdminConfig.email}`);
        } catch (error) {
            this.logger.error(`❌ Failed to create super admin: ${error.message}`, error.stack);
            throw new Error(`Super admin creation failed: ${error.message}`);
        }
    }

    private getSuperAdminConfig(): SuperAdminConfig {
        return {
            email: process.env.SUPER_ADMIN_EMAIL || 'owner@event-core.com',
            password: process.env.SUPER_ADMIN_PASSWORD || 'event@core#master',
            firstName: process.env.SUPER_ADMIN_FIRST_NAME || 'Event',
            middleName: process.env.SUPER_ADMIN_MIDDLE_NAME || 'Core',
            lastName: process.env.SUPER_ADMIN_LAST_NAME || 'Owner',
            fullName: process.env.SUPER_ADMIN_FULL_NAME || 'Event Core Owner',
            mobileNumber: process.env.SUPER_ADMIN_MOBILE || '03001234567',
            userName: process.env.SUPER_ADMIN_USERNAME || 'saasOwner',
        };
    }

    private async linkUserToPermission(schema: string, userId: string, permissionName: string): Promise<void> {
        await this.dataSource.query(`
            INSERT INTO "${schema}"."user_permissions" ("user_id", "permission_id")
            SELECT $1, p.id
            FROM "${schema}"."permissions" p
            WHERE p.name = $2
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_permissions"
                  WHERE user_id = $1 AND permission_id = p.id
              );
        `, [userId, permissionName]);
    }

    private async linkUserToRole(schema: string, userId: string, roleName: string): Promise<void> {
        await this.dataSource.query(`
            INSERT INTO "${schema}"."user_roles" ("user_id", "role_id")
            SELECT $1, r.id
            FROM "${schema}"."roles" r
            WHERE r.name = $2
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_roles"
                  WHERE user_id = $1 AND role_id = r.id
              );
        `, [userId, roleName]);
    }
}

