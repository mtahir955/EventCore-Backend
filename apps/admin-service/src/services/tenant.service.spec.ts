import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { TenantService } from './tenant.service';
import { TenantDatabaseInitService } from './tenant-database-init.service';
import { EmailService } from '@app/commons/services/email.service';
import { Tenant, TenantStatus, SubscriptionPlan } from '../entities/tenant.entity';
import { CreateTenantDto } from '../dto/create-tenant.dto';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { Client } from 'pg';

describe('TenantService', () => {
    let service: TenantService;
    let tenantRepository: jest.Mocked<Repository<Tenant>>;
    let tenantDatabaseInitService: jest.Mocked<TenantDatabaseInitService>;
    let emailService: jest.Mocked<EmailService>;
    let configService: jest.Mocked<ConfigService>;

    beforeEach(async () => {
        const mockRepository = {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
        };

        const mockTenantDatabaseInitService = {
            initializeTenantDatabase: jest.fn(),
        };

        const mockEmailService = {
            sendTenantCreationEmail: jest.fn().mockResolvedValue(undefined),
        };

        const mockConfigService = {
            get: jest.fn((key: string) => {
                const config: Record<string, any> = {
                    DB_HOST: 'localhost',
                    DB_PORT: '5432',
                    DB_USERNAME: 'postgres',
                    DB_PASSWORD: 'test',
                    FRONTEND_URL: 'http://localhost:3000',
                };
                return config[key];
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TenantService,
                {
                    provide: getRepositoryToken(Tenant),
                    useValue: mockRepository,
                },
                {
                    provide: TenantDatabaseInitService,
                    useValue: mockTenantDatabaseInitService,
                },
                {
                    provide: EmailService,
                    useValue: mockEmailService,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
            ],
        }).compile();

        service = module.get<TenantService>(TenantService);
        tenantRepository = module.get(getRepositoryToken(Tenant));
        tenantDatabaseInitService = module.get(TenantDatabaseInitService);
        emailService = module.get(EmailService);
        configService = module.get(ConfigService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        const createTenantDto: CreateTenantDto = {
            name: 'Test Tenant',
            subDomain: 'test-tenant',
            adminEmail: 'admin@test.com',
            adminPassword: 'password123',
            adminFirstName: 'Admin',
            adminLastName: 'User',
            adminMobileNumber: '1234567890',
            adminUserName: 'adminuser',
        };

        it('should create a new tenant successfully', async () => {
            // Mock: subdomain doesn't exist
            tenantRepository.findOne.mockResolvedValueOnce(null);
            
            // Mock: tenant creation
            const savedTenant = {
                id: 'tenant-123',
                ...createTenantDto,
                dbName: 'tenant_test_tenant_123',
                dbUsername: 'tenant_user_test',
                dbPassword: 'secure-password',
                status: TenantStatus.ACTIVE,
            } as Tenant;
            
            tenantRepository.create.mockReturnValue(savedTenant);
            tenantRepository.save.mockResolvedValueOnce(savedTenant);

            // Mock database creation (using jest.fn() for Client)
            jest.spyOn(Client.prototype, 'connect').mockResolvedValue(undefined);
            jest.spyOn(Client.prototype, 'query').mockResolvedValue({ rows: [] } as any);
            jest.spyOn(Client.prototype, 'end').mockResolvedValue(undefined);

            tenantDatabaseInitService.initializeTenantDatabase.mockResolvedValueOnce(undefined);

            const result = await service.create(createTenantDto);

            expect(tenantRepository.findOne).toHaveBeenCalledWith({
                where: { subDomain: 'test-tenant' },
            });
            expect(tenantRepository.save).toHaveBeenCalled();
            expect(tenantDatabaseInitService.initializeTenantDatabase).toHaveBeenCalled();
            expect(emailService.sendTenantCreationEmail).toHaveBeenCalled();
            expect(result.id).toBe('tenant-123');
            expect(result.dbPassword).toBeUndefined(); // Password should be hidden
        });

        it('should throw ConflictException if subdomain already exists', async () => {
            tenantRepository.findOne.mockResolvedValueOnce({
                id: 'existing-tenant',
                subDomain: 'test-tenant',
            } as Tenant);

            await expect(service.create(createTenantDto)).rejects.toThrow(ConflictException);
            expect(tenantRepository.save).not.toHaveBeenCalled();
        });

        it('should send email notification after tenant creation', async () => {
            tenantRepository.findOne.mockResolvedValueOnce(null);
            
            const savedTenant = {
                id: 'tenant-123',
                name: 'Test Tenant',
                subDomain: 'test-tenant',
            } as Tenant;
            
            tenantRepository.create.mockReturnValue(savedTenant);
            tenantRepository.save.mockResolvedValueOnce(savedTenant);

            jest.spyOn(Client.prototype, 'connect').mockResolvedValue(undefined);
            jest.spyOn(Client.prototype, 'query').mockResolvedValue({ rows: [] } as any);
            jest.spyOn(Client.prototype, 'end').mockResolvedValue(undefined);

            tenantDatabaseInitService.initializeTenantDatabase.mockResolvedValueOnce(undefined);

            await service.create(createTenantDto);

            expect(emailService.sendTenantCreationEmail).toHaveBeenCalledWith(
                'admin@test.com',
                'Admin User',
                'Test Tenant',
                'test-tenant',
                expect.stringContaining('http://localhost:3000'),
            );
        });
    });

    describe('suspend', () => {
        it('should suspend an active tenant', async () => {
            const tenant = {
                id: 'tenant-123',
                status: TenantStatus.ACTIVE,
            } as Tenant;

            tenantRepository.findOne.mockResolvedValueOnce(tenant);
            tenantRepository.save.mockResolvedValueOnce({
                ...tenant,
                status: TenantStatus.INACTIVE,
            } as Tenant);

            const result = await service.suspend('tenant-123');

            expect(result.status).toBe(TenantStatus.INACTIVE);
            expect(tenantRepository.save).toHaveBeenCalled();
        });
    });

    describe('activate', () => {
        it('should activate a suspended tenant', async () => {
            const tenant = {
                id: 'tenant-123',
                status: TenantStatus.INACTIVE,
            } as Tenant;

            tenantRepository.findOne.mockResolvedValueOnce(tenant);
            tenantRepository.save.mockResolvedValueOnce({
                ...tenant,
                status: TenantStatus.ACTIVE,
            } as Tenant);

            const result = await service.activate('tenant-123');

            expect(result.status).toBe(TenantStatus.ACTIVE);
            expect(tenantRepository.save).toHaveBeenCalled();
        });
    });
});

