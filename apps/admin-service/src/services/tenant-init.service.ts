import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Tenant, TenantStatus, Gender } from '../entities/tenant.entity';

@Injectable()
export class TenantInitService {
    private readonly logger = new Logger(TenantInitService.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Ensures default tenant exists
     */
    async ensureDefaultTenant(): Promise<void> {
        try {
            const defaultDbName = this.configService.get<string>('DEFAULT_TENANT_DB_NAME') || 'eventra_main';
            const tenantRepository = this.dataSource.getRepository(Tenant);
            
            const existingTenant = await tenantRepository.findOne({
                where: { dbName: defaultDbName },
            });

            if (existingTenant) {
                this.logger.log(`ℹ️  Default tenant already exists: ${defaultDbName}`);
                return;
            }

            const tenant = tenantRepository.create({
                name: 'Super Admin',
                subDomain: 'admin',
                dbName: defaultDbName,
                dbUsername: this.configService.get<string>('DB_USERNAME') || 'postgres',
                dbPassword: this.configService.get<string>('DB_PASSWORD') || 'abcd1234',
                schemas: 'admin,users,auth',
                status: TenantStatus.ACTIVE,
                gender: Gender.PREFER_NOT_TO_SAY,
                createdBy: 'system',
            });

            await tenantRepository.save(tenant);
            this.logger.log(`✅ Default tenant created: ${tenant.dbName}`);
        } catch (error) {
            this.logger.error(`❌ Failed to create default tenant: ${error.message}`, error.stack);
            throw new Error(`Default tenant creation failed: ${error.message}`);
        }
    }
}

