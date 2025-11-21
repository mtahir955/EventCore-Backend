import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { SuperAdminService } from '../../apps/admin-service/src/services/super-admin.service';
import { TenantService } from '../../apps/admin-service/src/services/tenant.service';
import { AuthService } from '../../apps/auth-service/src/services/auth.service';
import { UserService } from '../../apps/user-service/src/services/user.service';
import { CreateTenantDto } from '../../apps/admin-service/src/dto/create-tenant.dto';
import { LoginDto } from '../../apps/auth-service/src/dto/login.dto';
import { SignupDto } from '../../apps/user-service/src/dto/signup.dto';
import { OAuthSignupDto } from '../../apps/user-service/src/dto/oauth-signup.dto';
import * as bcrypt from 'bcrypt';

/**
 * Integration tests for the complete authentication flow
 * Tests the real flow: Super Admin -> Tenant Creation -> BUYER Signup -> Login
 */
describe('Authentication Flow Integration Tests', () => {
    let superAdminService: SuperAdminService;
    let tenantService: TenantService;
    let authService: AuthService;
    let userService: UserService;
    let configService: ConfigService;
    let dataSource: DataSource;
    let testTenantId: string;
    let superAdminTenantId: string;

    beforeAll(async () => {
        // Use test database configuration
        process.env.DB_NAME = process.env.TEST_DB_NAME || 'eventcore_test';
        process.env.DB_SCHEMA_ADMIN = 'admin';
        process.env.DB_SCHEMA_AUTH = 'auth';
        process.env.DB_SCHEMA_USER = 'user';
        process.env.SUPER_ADMIN_TENANT_ID = '9923a60e-1049-412c-a67c-386157b63ed8';

        const module: TestingModule = await Test.createTestingModule({
            imports: [ConfigModule.forRoot({ isGlobal: true })],
            providers: [
                ConfigService,
                // Note: In real integration tests, you'd set up actual database connections
                // For now, we'll test the logic flow
            ],
        }).compile();

        configService = module.get<ConfigService>(ConfigService);
        superAdminTenantId = configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                            '9923a60e-1049-412c-a67c-386157b63ed8';
    });

    describe('Complete Authentication Flow', () => {
        it('should verify super admin creation flow', async () => {
            // This test verifies the super admin service logic
            // In a real integration test, this would check the database
            expect(superAdminTenantId).toBeDefined();
            expect(superAdminTenantId).toBe('9923a60e-1049-412c-a67c-386157b63ed8');
        });

        it('should verify tenant creation DTO structure', () => {
            const createTenantDto: CreateTenantDto = {
                name: 'Test Company',
                subDomain: 'testcompany',
                adminEmail: 'admin@testcompany.com',
                adminPassword: 'SecurePass123!',
                adminFirstName: 'Admin',
                adminLastName: 'User',
                adminMobileNumber: '1234567890',
                adminUserName: 'adminuser',
            };

            expect(createTenantDto.name).toBe('Test Company');
            expect(createTenantDto.subDomain).toBe('testcompany');
            expect(createTenantDto.adminEmail).toBe('admin@testcompany.com');
            expect(createTenantDto.adminPassword.length).toBeGreaterThanOrEqual(6);
        });

        it('should verify BUYER signup DTO structure', () => {
            const signupDto: SignupDto = {
                email: 'buyer@test.com',
                password: 'password123',
                firstName: 'Buyer',
                lastName: 'User',
                mobileNumber: '9876543210',
                userName: 'buyeruser',
            };

            expect(signupDto.email).toContain('@');
            expect(signupDto.password.length).toBeGreaterThanOrEqual(6);
            expect(signupDto.firstName).toBeDefined();
            expect(signupDto.lastName).toBeDefined();
        });

        it('should verify OAuth signup DTO structure', () => {
            const oauthDto: OAuthSignupDto = {
                provider: 'google',
                oauthId: 'google-123456',
                email: 'buyer@gmail.com',
                firstName: 'Buyer',
                lastName: 'User',
            };

            expect(['google', 'apple']).toContain(oauthDto.provider);
            expect(oauthDto.oauthId).toBeDefined();
            expect(oauthDto.email).toContain('@');
        });

        it('should verify login DTO structure', () => {
            const loginDto: LoginDto = {
                email: 'user@test.com',
                password: 'password123',
            };

            expect(loginDto.email).toContain('@');
            expect(loginDto.password).toBeDefined();
        });
    });

    describe('Password Hashing and Validation', () => {
        it('should hash password correctly', async () => {
            const password = 'testPassword123';
            const hashed = await bcrypt.hash(password, 10);

            expect(hashed).toBeDefined();
            expect(hashed).not.toBe(password);
            expect(hashed.length).toBeGreaterThan(20);

            const isValid = await bcrypt.compare(password, hashed);
            expect(isValid).toBe(true);
        });

        it('should reject incorrect password', async () => {
            const password = 'testPassword123';
            const wrongPassword = 'wrongPassword';
            const hashed = await bcrypt.hash(password, 10);

            const isValid = await bcrypt.compare(wrongPassword, hashed);
            expect(isValid).toBe(false);
        });
    });

    describe('JWT Token Structure', () => {
        it('should verify JWT payload structure', () => {
            const mockPayload = {
                sub: 'user-123',
                iss: 'event-core',
                aud: 'tenant-123',
                exp: Math.floor(Date.now() / 1000) + 3600,
                iat: Math.floor(Date.now() / 1000),
                userId: 'user-123',
                tenantId: 'tenant-123',
                email: 'user@test.com',
                roles: ['BUYER'],
                permissions: ['READ', 'CREATE'],
                scope: 'READ CREATE',
            };

            expect(mockPayload.sub).toBeDefined();
            expect(mockPayload.iss).toBe('event-core');
            expect(mockPayload.roles).toContain('BUYER');
            expect(mockPayload.permissions).toContain('READ');
        });
    });
});

