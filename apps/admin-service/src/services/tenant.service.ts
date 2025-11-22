import {Injectable, NotFoundException, Logger, BadRequestException, ForbiddenException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {Client} from 'pg';
import {Tenant, TenantStatus, SubscriptionPlan} from '../entities/tenant.entity';
import {CreateTenantDto} from '../dto/create-tenant.dto';
import {UpdateTenantDto} from '../dto/update-tenant.dto';
import {ConfigService} from '@nestjs/config';
import {TenantDatabaseInitService} from './tenant-database-init.service';
import {EmailService} from '@app/commons/services/email.service';

@Injectable()
export class TenantService {
    private readonly logger = new Logger(TenantService.name);

    constructor(
        @InjectRepository(Tenant) 
        private readonly tenantRepository: Repository<Tenant>, 
        private readonly configService: ConfigService,
        private readonly tenantDatabaseInitService: TenantDatabaseInitService,
        private readonly emailService: EmailService,
    ) {
    }

    async create(createTenantDto: CreateTenantDto, createdBy?: string): Promise<Tenant> {
        try {
            // Validate subdomain uniqueness
            const existingTenant = await this.tenantRepository.findOne({
                where: { subDomain: createTenantDto.subDomain },
            });
            if (existingTenant) {
                throw new BadRequestException(
                    `Tenant with subdomain "${createTenantDto.subDomain}" already exists`
                );
            }

            const dbName = createTenantDto.dbName || `tenant_${createTenantDto.subDomain.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}`;
            const tenantName = createTenantDto.name;
            const dbUsername = `tenant_user_${dbName}`;
            const dbPassword = this.generateSecurePassword();

            // Create actual PostgreSQL database and user
            await this.createTenantDatabase(dbName, dbUsername, dbPassword);

            // Save tenant metadata in admin DB first (we need the ID)
            const tenant = this.tenantRepository.create({
                // Basic Information
                name: createTenantDto.name,
                subDomain: createTenantDto.subDomain,
                customDomain: createTenantDto.customDomain,
                // Database Configuration
                dbName,
                dbUsername,
                dbPassword,
                schemas: 'admin,users,auth',
                // Contact Information
                contactEmail: createTenantDto.contactEmail,
                contactPhone: createTenantDto.contactPhone,
                address: createTenantDto.address,
                city: createTenantDto.city,
                state: createTenantDto.state,
                country: createTenantDto.country,
                postalCode: createTenantDto.postalCode,
                // Business Information
                companyName: createTenantDto.companyName,
                registrationNumber: createTenantDto.registrationNumber,
                taxId: createTenantDto.taxId,
                website: createTenantDto.website,
                industry: createTenantDto.industry,
                // Configuration (with defaults)
                timezone: createTenantDto.timezone || 'UTC',
                locale: createTenantDto.locale || 'en',
                currency: createTenantDto.currency || 'USD',
                dateFormat: createTenantDto.dateFormat || 'MM/DD/YYYY',
                timeFormat: createTenantDto.timeFormat || 'HH:mm',
                // Subscription & Billing
                subscriptionPlan: createTenantDto.subscriptionPlan || SubscriptionPlan.FREE,
                billingEmail: createTenantDto.billingEmail,
                subscriptionStartDate: createTenantDto.subscriptionStartDate ? new Date(createTenantDto.subscriptionStartDate) : undefined,
                subscriptionEndDate: createTenantDto.subscriptionEndDate ? new Date(createTenantDto.subscriptionEndDate) : undefined,
                trialEndDate: createTenantDto.trialEndDate ? new Date(createTenantDto.trialEndDate) : undefined,
                // Limits & Quotas (with defaults)
                maxUsers: createTenantDto.maxUsers || 10,
                maxEvents: createTenantDto.maxEvents || 100,
                maxStorageBytes: createTenantDto.maxStorageBytes || 1073741824, // 1GB
                maxAttendeesPerEvent: createTenantDto.maxAttendeesPerEvent || 1000,
                // Branding
                logoUrl: createTenantDto.logoUrl,
                primaryColor: createTenantDto.primaryColor,
                secondaryColor: createTenantDto.secondaryColor,
                faviconUrl: createTenantDto.faviconUrl,
                // Features & Settings
                enabledFeatures: createTenantDto.enabledFeatures,
                settings: createTenantDto.settings,
                // Metadata
                notes: createTenantDto.notes,
                tags: createTenantDto.tags,
                // Status & Audit
                status: TenantStatus.ACTIVE,
                createdBy,
            });

            const savedTenant = await this.tenantRepository.save(tenant);
            this.logger.log(`✅ Tenant metadata saved: ${savedTenant.id}`);

            // Initialize tenant database with RBAC, roles, permissions, and admin user
            await this.tenantDatabaseInitService.initializeTenantDatabase(
                savedTenant.id,
                dbName,
                dbUsername,
                dbPassword,
                {
                    email: createTenantDto.adminEmail,
                    password: createTenantDto.adminPassword,
                    firstName: createTenantDto.adminFirstName,
                    middleName: createTenantDto.adminMiddleName,
                    lastName: createTenantDto.adminLastName,
                    fullName: `${createTenantDto.adminFirstName} ${createTenantDto.adminMiddleName || ''} ${createTenantDto.adminLastName}`.trim(),
                    mobileNumber: createTenantDto.adminMobileNumber,
                    userName: createTenantDto.adminUserName,
                },
            );

            const {dbPassword: _, ...safeTenant} = savedTenant; // hide DB password
            return safeTenant as Tenant;
        } catch (error) {
            this.logger.error(`❌ Failed to create tenant: ${error.message}`, error.stack);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Failed to create tenant: ${error.message}`);
        }
    }

    private generateSecurePassword(): string {
        // Generate a secure random password
        const length = 16;
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        return password;
    }

    findAll(includeDeleted: boolean = false): Promise<Tenant[]> {
        if (includeDeleted) {
            return this.tenantRepository.find();
        }
        return this.tenantRepository.find({
            where: { isDeleted: false },
        });
    }

    async findOne(id: string, includeDeleted: boolean = false): Promise<Tenant> {
        const where: any = { id };
        if (!includeDeleted) {
            where.isDeleted = false;
        }
        const tenant = await this.tenantRepository.findOne({where});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);
        const {dbPassword: _, ...safeTenant} = tenant;
        return safeTenant as Tenant;
    }

    async update(id: string, updateTenantDto: UpdateTenantDto, updatedBy?: string): Promise<Tenant> {
        const tenant = await this.findOne(id, false); // Don't allow updating deleted tenants
        Object.assign(tenant, updateTenantDto, {updatedBy});
        const updatedTenant = await this.tenantRepository.save(tenant);
        const {dbPassword: _, ...safeTenant} = updatedTenant;
        return safeTenant as Tenant;
    }

    /**
     * Soft delete a tenant (mark as deleted instead of hard delete)
     * This preserves data and allows for recovery if needed
     */
    async remove(id: string, deletedBy?: string): Promise<Tenant> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);

        // Soft delete: mark as deleted instead of dropping database
        tenant.isDeleted = true;
        tenant.updatedBy = deletedBy;
        const deletedTenant = await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} marked as deleted (soft delete)`);
        const {dbPassword: _, ...safeTenant} = deletedTenant;
        return safeTenant as Tenant;
    }

    /**
     * Hard delete a tenant (permanently remove tenant and drop database)
     * WARNING: This is irreversible. Use with caution.
     */
    async hardDelete(id: string): Promise<void> {
        const tenant = await this.tenantRepository.findOne({where: {id}});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);

        // Drop tenant DB
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        await client.connect();
        await client.query(`DROP DATABASE IF EXISTS "${tenant.dbName}"`);
        await client.end();

        await this.tenantRepository.remove(tenant);
        this.logger.log(`✅ Tenant ${id} permanently deleted (hard delete)`);
    }

    /**
     * Suspend a tenant (set status to INACTIVE)
     */
    async suspend(id: string, updatedBy?: string): Promise<Tenant> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        if (tenant.status === TenantStatus.INACTIVE || tenant.status === TenantStatus.SUSPENDED) {
            throw new BadRequestException(`Tenant ${id} is already suspended`);
        }

        tenant.status = TenantStatus.INACTIVE;
        tenant.updatedBy = updatedBy;
        const updatedTenant = await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} suspended successfully`);
        const {dbPassword: _, ...safeTenant} = updatedTenant;
        return safeTenant as Tenant;
    }

    /**
     * Activate a tenant (set status to ACTIVE)
     */
    async activate(id: string, updatedBy?: string): Promise<Tenant> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        if (tenant.status === TenantStatus.ACTIVE) {
            throw new BadRequestException(`Tenant ${id} is already active`);
        }

        tenant.status = TenantStatus.ACTIVE;
        tenant.updatedBy = updatedBy;
        const updatedTenant = await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} activated successfully`);
        const {dbPassword: _, ...safeTenant} = updatedTenant;
        return safeTenant as Tenant;
    }

    private async createTenantDatabase(dbName: string, dbUsername: string, dbPassword: string) {
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });

        try {
            await client.connect();
            this.logger.log(`📌 Creating tenant database: ${dbName}`);

            // Check if database already exists
            const dbCheck = await client.query(
                `SELECT 1 FROM pg_database WHERE datname = $1`,
                [dbName]
            );
            if (dbCheck.rows.length > 0) {
                throw new BadRequestException(`Database "${dbName}" already exists`);
            }

            // Create database
            await client.query(`CREATE DATABASE "${dbName}"`);
            this.logger.log(`✅ Database "${dbName}" created`);

            // Check if user already exists
            const userCheck = await client.query(
                `SELECT 1 FROM pg_user WHERE usename = $1`,
                [dbUsername]
            );
            if (userCheck.rows.length > 0) {
                // User exists, just grant privileges
                this.logger.log(`ℹ️  User "${dbUsername}" already exists, granting privileges`);
            } else {
                // Create user
                await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD $1`, [dbPassword]);
                this.logger.log(`✅ User "${dbUsername}" created`);
            }

            // Grant privileges
            await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUsername}"`);
            
            // Also grant schema privileges (connect to the new database first)
            await client.end();
            
            // Connect to the new database to grant schema privileges
            const tenantClient = new Client({
                host: this.configService.get('DB_HOST'),
                port: parseInt(<string>this.configService.get('DB_PORT')),
                user: this.configService.get('DB_USERNAME'),
                password: this.configService.get('DB_PASSWORD'),
                database: dbName,
            });
            
            await tenantClient.connect();
            await tenantClient.query(`GRANT ALL ON SCHEMA public TO "${dbUsername}"`);
            await tenantClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO "${dbUsername}"`);
            await tenantClient.end();
            
            this.logger.log(`✅ Privileges granted to user "${dbUsername}"`);
        } catch (error) {
            await client.end().catch(() => {});
            this.logger.error(`❌ Failed to create tenant database: ${error.message}`);
            throw error;
        }
    }
}
