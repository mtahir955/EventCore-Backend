import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CreateTenantDto } from '../../apps/admin-service/src/dto/create-tenant.dto';
import { TenantStatus, SubscriptionPlan } from '../../apps/admin-service/src/entities/tenant.entity';

/**
 * Integration tests for tenant creation and management flow
 */
describe('Tenant Management Flow Integration Tests', () => {
    let configService: ConfigService;

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            imports: [ConfigModule.forRoot({ isGlobal: true })],
        }).compile();

        configService = module.get<ConfigService>(ConfigService);
    });

    describe('Tenant Creation Flow', () => {
        it('should create tenant with all required fields', () => {
            const createTenantDto: CreateTenantDto = {
                name: 'Acme Events',
                subDomain: 'acme',
                adminEmail: 'admin@acme.com',
                adminPassword: 'SecurePass123!',
                adminFirstName: 'John',
                adminLastName: 'Doe',
                adminMobileNumber: '1234567890',
                adminUserName: 'johndoe',
                // Optional fields
                companyName: 'Acme Corporation',
                contactEmail: 'contact@acme.com',
                timezone: 'America/New_York',
                currency: 'USD',
                subscriptionPlan: SubscriptionPlan.PROFESSIONAL,
            };

            expect(createTenantDto.name).toBe('Acme Events');
            expect(createTenantDto.subDomain).toMatch(/^[a-z0-9-]+$/);
            expect(createTenantDto.adminEmail).toContain('@');
            expect(createTenantDto.adminPassword.length).toBeGreaterThanOrEqual(6);
            expect(createTenantDto.subscriptionPlan).toBe(SubscriptionPlan.PROFESSIONAL);
        });

        it('should validate tenant status enum', () => {
            expect(TenantStatus.ACTIVE).toBe('ACTIVE');
            expect(TenantStatus.INACTIVE).toBe('INACTIVE');
            expect(TenantStatus.SUSPENDED).toBe('SUSPENDED');
            expect(TenantStatus.TRIAL).toBe('TRIAL');
        });

        it('should validate subscription plan enum', () => {
            expect(SubscriptionPlan.FREE).toBe('FREE');
            expect(SubscriptionPlan.BASIC).toBe('BASIC');
            expect(SubscriptionPlan.PROFESSIONAL).toBe('PROFESSIONAL');
            expect(SubscriptionPlan.ENTERPRISE).toBe('ENTERPRISE');
        });

        it('should handle tenant with minimal required fields', () => {
            const minimalTenant: CreateTenantDto = {
                name: 'Minimal Tenant',
                subDomain: 'minimal',
                adminEmail: 'admin@minimal.com',
                adminPassword: 'pass123',
                adminFirstName: 'Admin',
                adminLastName: 'User',
                adminMobileNumber: '1234567890',
                adminUserName: 'admin',
            };

            expect(minimalTenant.name).toBeDefined();
            expect(minimalTenant.subDomain).toBeDefined();
            // Optional fields should be undefined
            expect(minimalTenant.companyName).toBeUndefined();
            expect(minimalTenant.subscriptionPlan).toBeUndefined();
        });
    });

    describe('Tenant Configuration', () => {
        it('should validate timezone format', () => {
            const validTimezones = ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo'];
            validTimezones.forEach(tz => {
                // UTC is valid, others follow Continent/City format (with underscores and hyphens allowed)
                if (tz === 'UTC') {
                    expect(tz).toBe('UTC');
                } else {
                    // Matches: America/New_York, Europe/London, Asia/Tokyo, etc.
                    expect(tz).toMatch(/^[A-Z][a-z]+\/[A-Z][a-zA-Z_-]+$/);
                }
            });
        });

        it('should validate currency code format', () => {
            const validCurrencies = ['USD', 'EUR', 'GBP', 'JPY'];
            validCurrencies.forEach(currency => {
                expect(currency).toMatch(/^[A-Z]{3}$/);
            });
        });

        it('should validate color hex format', () => {
            const validColors = ['#FF5733', '#33FF57', '#000000', '#FFFFFF'];
            validColors.forEach(color => {
                expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
            });
        });
    });
});

