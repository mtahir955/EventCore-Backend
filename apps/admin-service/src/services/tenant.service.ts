import {Injectable, NotFoundException, Logger, BadRequestException, ForbiddenException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {Client} from 'pg';
import {Tenant, TenantStatus, SubscriptionPlan, MonthlyPaymentStatus} from '../entities/tenant.entity';
import {CreateTenantDto} from '../dto/create-tenant.dto';
import {UpdateTenantDto} from '../dto/update-tenant.dto';
import {ConfigService} from '@nestjs/config';
import {TenantDatabaseInitService} from './tenant-database-init.service';
import {EmailService} from '@app/commons/services/email.service';
import {FileUploadService} from './file-upload.service';

@Injectable()
export class TenantService {
    private readonly logger = new Logger(TenantService.name);

    constructor(
        @InjectRepository(Tenant) 
        private readonly tenantRepository: Repository<Tenant>, 
        private readonly configService: ConfigService,
        private readonly tenantDatabaseInitService: TenantDatabaseInitService,
        private readonly emailService: EmailService,
        private readonly fileUploadService: FileUploadService,
    ) {
    }

    async create(
        createTenantDto: CreateTenantDto, 
        files?: { logo?: any[], banner?: any[], favicon?: any[] },
        createdBy?: string
    ): Promise<Tenant> {
        let dbName: string = ''; // Declare outside try block for error handling
        try {
            // File uploads are optional - if not provided, use logoUrl/bannerUrl from DTO
            // If files are provided, they take precedence over URLs

            // Validate subdomain uniqueness
            const existingTenantBySubdomain = await this.tenantRepository.findOne({
                where: { subDomain: createTenantDto.subDomain },
            });
            if (existingTenantBySubdomain) {
                throw new BadRequestException(
                    `Tenant with subdomain "${createTenantDto.subDomain}" already exists`
                );
            }

            // Validate name uniqueness
            const existingTenantByName = await this.tenantRepository.findOne({
                where: { name: createTenantDto.name },
            });
            if (existingTenantByName) {
                throw new BadRequestException(
                    `Tenant with name "${createTenantDto.name}" already exists`
                );
            }

            // Validate custom domain uniqueness (if provided)
            if (createTenantDto.customDomain) {
                const existingTenantByDomain = await this.tenantRepository.findOne({
                    where: { customDomain: createTenantDto.customDomain },
                });
                if (existingTenantByDomain) {
                    throw new BadRequestException(
                        `Tenant with custom domain "${createTenantDto.customDomain}" already exists`
                    );
                }
            }

            // Generate database name: if not provided, use {tenant_name}_database
            // Sanitize tenant name: lowercase, replace spaces/special chars with underscores, remove consecutive underscores
            const sanitizedName = createTenantDto.name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '_')
                .replace(/_+/g, '_')
                .replace(/^_|_$/g, '');
            
            dbName = createTenantDto.dbName || `${sanitizedName}_database`;
            
            // Validate dbName uniqueness
            const existingTenantByDbName = await this.tenantRepository.findOne({
                where: { dbName },
            });
            if (existingTenantByDbName) {
                throw new BadRequestException(
                    `Database "${dbName}" is already in use by tenant "${existingTenantByDbName.name}"`
                );
            }
            
            // Check if database already exists (from a previous failed attempt)
            // If it exists but no tenant record exists, we'll clean it up and recreate
            const dbExists = await this.checkDatabaseExists(dbName);
            if (dbExists) {
                // Database exists but no tenant record - it's orphaned from a failed creation
                // Add timestamp to make it unique
                dbName = `${sanitizedName}_database_${Date.now()}`;
                this.logger.warn(`⚠️  Database "${sanitizedName}_database" exists but is orphaned. Using "${dbName}" instead.`);
                
                // Check again if the new dbName is unique
                const existingTenantByNewDbName = await this.tenantRepository.findOne({
                    where: { dbName },
                });
                if (existingTenantByNewDbName) {
                    // If still exists, try one more time with a random suffix
                    dbName = `${sanitizedName}_database_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
                }
            }
            
            // Use master DB credentials if not provided
            const masterDbUsername = this.configService.get<string>('DB_USERNAME') || 'postgres';
            const masterDbPassword = this.configService.get<string>('DB_PASSWORD') || 'abcd1234';
            
            const dbUsername = createTenantDto.dbUsername || masterDbUsername;
            const dbPassword = createTenantDto.dbPassword || masterDbPassword;

            // Create actual PostgreSQL database
            // If custom credentials provided, create new DB user; otherwise use master DB credentials
            if (createTenantDto.dbUsername && createTenantDto.dbPassword) {
                // Create database with new user
                await this.createTenantDatabase(dbName, dbUsername, dbPassword);
            } else {
                // Use master database connection - just create the database (no new user)
                await this.createTenantDatabaseOnly(dbName);
            }

            // Handle file uploads
            let logoFileInfo: { path: string; filename: string; originalName: string; mimetype: string; size: number } | null = null;
            let bannerFileInfo: { path: string; filename: string; originalName: string; mimetype: string; size: number } | null = null;
            let faviconFileInfo: { path: string; filename: string; originalName: string; mimetype: string; size: number } | null = null;

            if (files) {
                // Process logo file
                if (files.logo && files.logo.length > 0) {
                    logoFileInfo = await this.fileUploadService.saveFile(files.logo[0], 'logos');
                }
                // Process banner file
                if (files.banner && files.banner.length > 0) {
                    bannerFileInfo = await this.fileUploadService.saveFile(files.banner[0], 'banners');
                }
                // Process favicon file
                if (files.favicon && files.favicon.length > 0) {
                    faviconFileInfo = await this.fileUploadService.saveFile(files.favicon[0], 'favicons');
                }
            }

            // Save tenant metadata in admin DB first (we need the ID)
            const tenantData: Partial<Tenant> = {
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
                contactEmail: createTenantDto.email || createTenantDto.contactEmail, // Use email field (required) or contactEmail (optional)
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
                // Branding - File uploads take precedence over URLs
                logoUrl: logoFileInfo ? (this.fileUploadService.getFileUrl(logoFileInfo.path) || undefined) : createTenantDto.logoUrl,
                logoFilename: logoFileInfo?.filename,
                logoOriginalName: logoFileInfo?.originalName,
                bannerUrl: bannerFileInfo ? (this.fileUploadService.getFileUrl(bannerFileInfo.path) || undefined) : createTenantDto.bannerUrl,
                bannerFilename: bannerFileInfo?.filename,
                bannerOriginalName: bannerFileInfo?.originalName,
                faviconUrl: faviconFileInfo ? (this.fileUploadService.getFileUrl(faviconFileInfo.path) || undefined) : createTenantDto.faviconUrl,
                faviconFilename: faviconFileInfo?.filename,
                faviconOriginalName: faviconFileInfo?.originalName,
                primaryColor: createTenantDto.primaryColor,
                secondaryColor: createTenantDto.secondaryColor,
                // Theme
                theme: createTenantDto.theme || 'light',
                // Contact Details - Additional
                phoneCountryCode: createTenantDto.phoneCountryCode,
                nationalIdNumber: createTenantDto.nationalIdNumber,
                gender: createTenantDto.gender,
                monthlyPaymentStatus: createTenantDto.monthlyPaymentStatus || MonthlyPaymentStatus.UNPAID,
                // Database Configuration - Additional
                dbSmtp: createTenantDto.dbSmtp,
                // Content Pages
                aboutPage: createTenantDto.aboutPage,
                privacyPolicies: createTenantDto.privacyPolicies,
                faqs: createTenantDto.faqs,
                termsAndConditions: createTenantDto.termsAndConditions,
                // Social Media Links
                socialFacebook: createTenantDto.socialFacebook,
                socialTwitter: createTenantDto.socialTwitter,
                socialInstagram: createTenantDto.socialInstagram,
                socialYoutube: createTenantDto.socialYoutube,
                // Features & Settings
                enabledFeatures: createTenantDto.enabledFeatures,
                settings: createTenantDto.settings,
                // Metadata
                notes: createTenantDto.notes,
                tags: createTenantDto.tags,
                // Status & Audit
                status: createTenantDto.status ? (createTenantDto.status === 'ACTIVE' ? TenantStatus.ACTIVE : TenantStatus.INACTIVE) : TenantStatus.ACTIVE,
                createdBy,
            };
            
            const tenant = this.tenantRepository.create(tenantData) as Tenant;

            const savedTenant = await this.tenantRepository.save(tenant) as Tenant;
            this.logger.log(`✅ Tenant metadata saved: ${savedTenant.id}`);

            // Initialize tenant database with RBAC, roles, and permissions
            // Admin user for tenant will be created via separate APIs
            await this.tenantDatabaseInitService.initializeTenantDatabase(
                savedTenant.id,
                dbName,
                dbUsername,
                dbPassword,
                undefined, // No admin user created here - will be created via other APIs
            );

            const {dbPassword: _, ...safeTenant} = savedTenant; // hide DB password
            return safeTenant as Tenant;
        } catch (error) {
            this.logger.error(`❌ Failed to create tenant: ${error.message}`, error.stack);
            
            // Handle duplicate key errors with more specific messages
            if (error.code === '23505') { // PostgreSQL unique constraint violation
                const errorMessage = error.message || '';
                
                // Check which unique constraint was violated
                if (errorMessage.includes('sub_domain') || errorMessage.includes('subDomain')) {
                    throw new BadRequestException(
                        `Tenant with subdomain "${createTenantDto.subDomain}" already exists`
                    );
                } else if (errorMessage.includes('name')) {
                    throw new BadRequestException(
                        `Tenant with name "${createTenantDto.name}" already exists`
                    );
                } else if (errorMessage.includes('db_name') || errorMessage.includes('dbName')) {
                    throw new BadRequestException(
                        `Database "${dbName}" is already in use by another tenant`
                    );
                } else if (errorMessage.includes('custom_domain') || errorMessage.includes('customDomain')) {
                    throw new BadRequestException(
                        `Tenant with custom domain "${createTenantDto.customDomain}" already exists`
                    );
                } else {
                    throw new BadRequestException(
                        `A tenant with the same information already exists. Please check subdomain, name, or database name.`
                    );
                }
            }
            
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

    /**
     * Map database status to display status
     * ACTIVE -> Active, SUSPENDED/INACTIVE -> Banned
     */
    private mapStatusForDisplay(status: TenantStatus): string {
        switch (status) {
            case TenantStatus.ACTIVE:
                return 'Active';
            case TenantStatus.SUSPENDED:
            case TenantStatus.INACTIVE:
                return 'Banned';
            case TenantStatus.TRIAL:
                return 'Trial';
            default:
                return status;
        }
    }

    /**
     * Get all tenants with pagination, search, and filtering
     */
    async findAll(queryDto?: any, includeDeleted: boolean = false) {
        try {
            const { 
                search, 
                page = 1, 
                limit = 10, 
                sortBy = 'name', 
                sortOrder = 'ASC',
                status,
                industry
            } = queryDto || {};

            const skip = (page - 1) * limit;

            const queryBuilder = this.tenantRepository.createQueryBuilder('tenant');

            // Filter out deleted tenants by default
            if (!includeDeleted) {
                queryBuilder.where('tenant.isDeleted = :isDeleted', { isDeleted: false });
            }

            // Apply search filter (searches in name, email, subdomain)
            if (search) {
                queryBuilder.andWhere(
                    '(tenant.name ILIKE :search OR tenant.contactEmail ILIKE :search OR tenant.subDomain ILIKE :search)',
                    { search: `%${search}%` }
                );
            }

            // Filter by status
            if (status) {
                queryBuilder.andWhere('tenant.status = :status', { status });
            }

            // Filter by industry
            if (industry) {
                queryBuilder.andWhere('tenant.industry = :industry', { industry });
            }

            // Apply sorting
            const validSortFields = ['name', 'subDomain', 'status', 'createdAt', 'updatedAt'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`tenant.${sortField}`, sortOrder);

            // Get total count before pagination
            const total = await queryBuilder.getCount();

            // Apply pagination
            queryBuilder.skip(skip).take(limit);

            const tenants = await queryBuilder.getMany();

            // Map to table format (only return fields needed for the table)
            const data = tenants.map(tenant => ({
                id: tenant.id,
                name: tenant.name,
                email: tenant.contactEmail || '',
                category: tenant.industry || 'Event Organizer/Host',
                subDomain: tenant.subDomain,
                status: this.mapStatusForDisplay(tenant.status),
                createdAt: tenant.createdAt,
                updatedAt: tenant.updatedAt,
            }));

            return {
                data,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            this.logger.error(`❌ Failed to retrieve tenants: ${error.message}`, error.stack);
            throw new BadRequestException(`Failed to retrieve tenants: ${error.message}`);
        }
    }

    async findOne(id: string, includeDeleted: boolean = false): Promise<any> {
        const where: any = { id };
        if (!includeDeleted) {
            where.isDeleted = false;
        }
        const tenant = await this.tenantRepository.findOne({where});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);
        
        // Format response to match profile page structure
        const fullPhoneNumber = tenant.phoneCountryCode 
            ? `${tenant.phoneCountryCode} ${tenant.contactPhone || ''}`.trim()
            : tenant.contactPhone || '';
        
        // Format full address
        const addressParts = [
            tenant.address,
            tenant.city,
            tenant.state,
            tenant.postalCode,
            tenant.country
        ].filter(Boolean);
        const fullAddress = addressParts.length > 0 ? addressParts.join(', ') : tenant.address || '';

        // Map status to display format
        const profileStatus = this.mapStatusForDisplay(tenant.status);

        // TODO: These would be calculated from actual events/tickets data when available
        // For now, returning 0 as placeholder
        const numberOfEventsConducted = 0; // Would query from events table
        const ticketsSold = 0; // Would query from tickets/orders table

        // Payment method - could be from billing info or subscription
        const paymentMethod = tenant.subscriptionPlan || 'Not Set';

        return {
            // Profile Information
            id: tenant.id,
            name: tenant.name,
            profilePicture: tenant.logoUrl || null, // Using logo as profile picture
            
            // Basic Information (matching the profile page layout)
            email: tenant.contactEmail || '',
            phoneNumber: fullPhoneNumber,
            address: fullAddress,
            profileStatus: profileStatus,
            
            // Statistics (placeholders for now - would be calculated from actual data)
            numberOfEventsConducted: numberOfEventsConducted,
            ticketsSold: ticketsSold,
            paymentMethod: paymentMethod,
            
            // Additional Details
            subDomain: tenant.subDomain,
            customDomain: tenant.customDomain,
            industry: tenant.industry || 'Event Organizer/Host',
            companyName: tenant.companyName,
            website: tenant.website,
            registrationNumber: tenant.registrationNumber,
            taxId: tenant.taxId,
            nationalIdNumber: tenant.nationalIdNumber,
            gender: tenant.gender,
            monthlyPaymentStatus: tenant.monthlyPaymentStatus,
            
            // Subscription Information
            subscriptionPlan: tenant.subscriptionPlan,
            subscriptionStartDate: tenant.subscriptionStartDate,
            subscriptionEndDate: tenant.subscriptionEndDate,
            trialEndDate: tenant.trialEndDate,
            billingEmail: tenant.billingEmail,
            
            // Configuration
            timezone: tenant.timezone,
            locale: tenant.locale,
            currency: tenant.currency,
            dateFormat: tenant.dateFormat,
            timeFormat: tenant.timeFormat,
            theme: tenant.theme,
            
            // Branding
            logoUrl: tenant.logoUrl,
            bannerUrl: tenant.bannerUrl,
            primaryColor: tenant.primaryColor,
            secondaryColor: tenant.secondaryColor,
            faviconUrl: tenant.faviconUrl,
            
            // Limits & Quotas
            maxUsers: tenant.maxUsers,
            maxEvents: tenant.maxEvents,
            maxStorageBytes: tenant.maxStorageBytes,
            maxAttendeesPerEvent: tenant.maxAttendeesPerEvent,
            
            // Content Pages
            aboutPage: tenant.aboutPage,
            privacyPolicies: tenant.privacyPolicies,
            faqs: tenant.faqs,
            termsAndConditions: tenant.termsAndConditions,
            
            // Social Media
            socialFacebook: tenant.socialFacebook,
            socialTwitter: tenant.socialTwitter,
            socialInstagram: tenant.socialInstagram,
            socialYoutube: tenant.socialYoutube,
            
            // Metadata
            notes: tenant.notes,
            tags: tenant.tags,
            enabledFeatures: tenant.enabledFeatures,
            settings: tenant.settings,
            
            // Audit
            createdAt: tenant.createdAt,
            updatedAt: tenant.updatedAt,
            createdBy: tenant.createdBy,
            updatedBy: tenant.updatedBy,
        };
    }

    async update(id: string, updateTenantDto: UpdateTenantDto, updatedBy?: string): Promise<any> {
        // Get the actual tenant entity (not the formatted response)
        const where: any = { id, isDeleted: false };
        const tenant = await this.tenantRepository.findOne({where});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);
        
        // Update tenant
        Object.assign(tenant, updateTenantDto, {updatedBy});
        const updatedTenant = await this.tenantRepository.save(tenant);
        
        // Return formatted response using findOne
        return this.findOne(id, false);
    }

    /**
     * Soft delete a tenant (mark as deleted instead of hard delete)
     * Sets isDeleted = true and status = INACTIVE
     * This preserves data and allows for recovery if needed
     */
    async remove(id: string, deletedBy?: string): Promise<any> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);

        // Soft delete: mark as deleted and set status to INACTIVE
        tenant.isDeleted = true;
        tenant.status = TenantStatus.INACTIVE;
        tenant.updatedBy = deletedBy;
        await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} marked as deleted (soft delete)`);
        return {
            message: `Tenant has been deleted successfully`,
            data: {
                id: tenant.id,
                name: tenant.name,
                isDeleted: true,
                status: 'INACTIVE',
            },
        };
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
     * Suspend a tenant (set status to SUSPENDED)
     */
    async suspend(id: string, updatedBy?: string): Promise<any> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        if (tenant.status === TenantStatus.SUSPENDED) {
            throw new BadRequestException(`Tenant ${id} is already suspended`);
        }

        tenant.status = TenantStatus.SUSPENDED;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} suspended successfully`);
        return this.findOne(id, false);
    }

    /**
     * Inactivate a tenant (set status to INACTIVE)
     */
    async inactivate(id: string, updatedBy?: string): Promise<any> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        if (tenant.status === TenantStatus.INACTIVE) {
            throw new BadRequestException(`Tenant ${id} is already inactive`);
        }

        tenant.status = TenantStatus.INACTIVE;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} inactivated successfully`);
        return this.findOne(id, false);
    }

    /**
     * Activate a tenant (set status to ACTIVE)
     */
    async activate(id: string, updatedBy?: string): Promise<any> {
        const tenant = await this.tenantRepository.findOne({where: {id, isDeleted: false}});
        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        if (tenant.isDeleted) {
            throw new BadRequestException('Cannot activate a deleted tenant. Restore first.');
        }

        if (tenant.status === TenantStatus.ACTIVE) {
            throw new BadRequestException(`Tenant ${id} is already active`);
        }

        tenant.status = TenantStatus.ACTIVE;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        
        this.logger.log(`✅ Tenant ${id} activated successfully`);
        return this.findOne(id, false);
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
            
            // Escape single quotes in password to prevent SQL injection
            const escapedPassword = dbPassword.replace(/'/g, "''");
            
            if (userCheck.rows.length > 0) {
                // User exists, update password and grant privileges
                this.logger.log(`ℹ️  User "${dbUsername}" already exists, updating password and granting privileges`);
                await client.query(`ALTER USER "${dbUsername}" WITH PASSWORD '${escapedPassword}'`);
                this.logger.log(`✅ Password updated for user "${dbUsername}"`);
            } else {
                // Create user - PostgreSQL doesn't support parameterized queries for CREATE USER
                await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD '${escapedPassword}'`);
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

    /**
     * Check if a database exists
     */
    private async checkDatabaseExists(dbName: string): Promise<boolean> {
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });

        try {
            await client.connect();
            const result = await client.query(
                `SELECT 1 FROM pg_database WHERE datname = $1`,
                [dbName]
            );
            await client.end();
            return result.rows.length > 0;
        } catch (error) {
            await client.end().catch(() => {});
            return false;
        }
    }

    /**
     * Create tenant database only (without creating a new user)
     * Used when tenant uses master DB credentials
     */
    private async createTenantDatabaseOnly(dbName: string) {
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });

        try {
            await client.connect();
            this.logger.log(`📌 Creating tenant database (using master DB credentials): ${dbName}`);

            // Check if database already exists
            const dbCheck = await client.query(
                `SELECT 1 FROM pg_database WHERE datname = $1`,
                [dbName]
            );
            if (dbCheck.rows.length > 0) {
                throw new BadRequestException(`Database "${dbName}" already exists`);
            }

            // Create database only (no new user - will use master DB user)
            await client.query(`CREATE DATABASE "${dbName}"`);
            this.logger.log(`✅ Database "${dbName}" created (using master DB credentials)`);

            await client.end();
        } catch (error) {
            this.logger.error(`❌ Failed to create tenant database: ${error.message}`);
            throw error;
        }
    }
}
