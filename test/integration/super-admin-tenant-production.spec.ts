import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { SuperAdminService } from '../../apps/admin-service/src/services/super-admin.service';
import { TenantService } from '../../apps/admin-service/src/services/tenant.service';
import { AuthService } from '../../apps/auth-service/src/services/auth.service';
import { TenantServiceModule } from '../../apps/admin-service/src/tenant-service.module';
import { AuthServiceModule } from '../../apps/auth-service/src/auth-service.module';
import { Tenant, TenantStatus } from '../../apps/admin-service/src/entities/tenant.entity';
import { CreateTenantDto } from '../../apps/admin-service/src/dto/create-tenant.dto';
import { UpdateTenantDto } from '../../apps/admin-service/src/dto/update-tenant.dto';
import { LoginDto } from '../../apps/auth-service/src/dto/login.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

/**
 * Comprehensive Production-Ready Integration Tests
 * Tests Super Admin auto-creation, Tenant CRUD, Suspend/Activate, Soft Delete, and Tenant Admin Login
 */
describe('Super Admin & Tenant Management - Production Ready Tests', () => {
    let superAdminService: SuperAdminService;
    let tenantService: TenantService;
    let authService: AuthService;
    let dataSource: DataSource;
    let configService: ConfigService;
    let superAdminEmail: string;
    let superAdminPassword: string;
    let superAdminTenantId: string;
    let createdTenantId: string;
    let createdTenantAdminEmail: string;
    let createdTenantAdminPassword: string;

    beforeAll(async () => {
        // Use test database configuration
        process.env.DB_NAME = process.env.TEST_DB_NAME || process.env.DB_NAME || 'eventcore';
        process.env.DB_SCHEMA_ADMIN = 'admin';
        process.env.DB_SCHEMA_AUTH = 'auth';
        process.env.DB_SCHEMA_USER = 'user';
        process.env.SUPER_ADMIN_TENANT_ID = '9923a60e-1049-412c-a67c-386157b63ed8';

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({ isGlobal: true }),
                TenantServiceModule,
                AuthServiceModule,
            ],
        }).compile();

        configService = module.get<ConfigService>(ConfigService);
        superAdminService = module.get<SuperAdminService>(SuperAdminService);
        tenantService = module.get<TenantService>(TenantService);
        authService = module.get<AuthService>(AuthService);
        dataSource = module.get<DataSource>(DataSource);

        // Get super admin credentials from config
        superAdminEmail = configService.get<string>('SUPER_ADMIN_EMAIL') || 'owner@event-core.com';
        superAdminPassword = configService.get<string>('SUPER_ADMIN_PASSWORD') || 'SuperAdmin@123';
        superAdminTenantId = configService.get<string>('SUPER_ADMIN_TENANT_ID') || '9923a60e-1049-412c-a67c-386157b63ed8';

        // Ensure super admin exists
        await superAdminService.ensureDefaultSuperAdmin();
    });

    afterAll(async () => {
        // Clean up: Soft delete test tenant if it exists
        if (createdTenantId) {
            try {
                const tenant = await tenantService.findOne(createdTenantId, true); // Include deleted
                if (tenant && !tenant.isDeleted) {
                    await tenantService.remove(createdTenantId, 'test-cleanup');
                }
            } catch (error) {
                // Tenant might already be deleted, ignore
            }
        }
    });

    describe('1. Super Admin Auto-Creation', () => {
        it('should automatically create super admin user on application bootstrap', async () => {
            const schemaUser = configService.get<string>('DB_SCHEMA_USER') || 'user';
            const result = await dataSource.query(
                `SELECT id, email, first_name, last_name FROM "${schemaUser}"."users" WHERE email = $1`,
                [superAdminEmail]
            );

            expect(result.length).toBeGreaterThan(0);
            expect(result[0].email).toBe(superAdminEmail);

            // Verify SUPER_ADMIN role is assigned
            const roleResult = await dataSource.query(
                `SELECT r.name FROM "${schemaUser}"."roles" r
                 INNER JOIN "${schemaUser}"."user_roles" ur ON r.id = ur.role_id
                 WHERE ur.user_id = $1 AND r.name = 'SUPER_ADMIN'`,
                [result[0].id]
            );

            expect(roleResult.length).toBeGreaterThan(0);
            expect(roleResult[0].name).toBe('SUPER_ADMIN');

            // Verify ALL permission is assigned
            const permResult = await dataSource.query(
                `SELECT p.name FROM "${schemaUser}"."permissions" p
                 INNER JOIN "${schemaUser}"."user_permissions" up ON p.id = up.permission_id
                 WHERE up.user_id = $1 AND p.name = 'ALL'`,
                [result[0].id]
            );

            expect(permResult.length).toBeGreaterThan(0);
            expect(permResult[0].name).toBe('ALL');
        });

        it('should allow super admin to login', async () => {
            const loginDto: LoginDto = {
                email: superAdminEmail,
                password: superAdminPassword,
            };

            const user = await authService.validateUser(superAdminTenantId, loginDto);
            expect(user).toBeDefined();
            expect(user.email).toBe(superAdminEmail);

            const loginResult = await authService.login(user, superAdminTenantId);
            expect(loginResult).toHaveProperty('accessToken');
            expect(loginResult).toHaveProperty('user');
            expect(loginResult.user.email).toBe(superAdminEmail);
            expect(loginResult.roles).toContain('SUPER_ADMIN');
            expect(loginResult.permissions).toContain('ALL');
        });
    });

    describe('2. Tenant CRUD Operations', () => {
        it('should create a new tenant with admin user', async () => {
            const createTenantDto: CreateTenantDto = {
                name: 'Test Tenant Production',
                subDomain: `test-tenant-${Date.now()}`,
                contactEmail: 'contact@testtenant.com',
                contactPhone: '+1234567890',
                country: 'USA',
                city: 'New York',
                adminEmail: `admin-${Date.now()}@testtenant.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Test',
                adminLastName: 'Admin',
                adminMobileNumber: '+1234567891',
                adminUserName: `admin-${Date.now()}`,
            };

            const tenant = await tenantService.create(createTenantDto, 'super-admin-test');

            expect(tenant).toHaveProperty('id');
            expect(tenant.name).toBe(createTenantDto.name);
            expect(tenant.subDomain).toBe(createTenantDto.subDomain);
            expect(tenant.status).toBe(TenantStatus.ACTIVE);
            expect(tenant.isDeleted).toBe(false);
            expect(tenant).not.toHaveProperty('dbPassword'); // Should be hidden

            createdTenantId = tenant.id;
            createdTenantAdminEmail = createTenantDto.adminEmail;
            createdTenantAdminPassword = createTenantDto.adminPassword;
        });

        it('should retrieve all tenants (excluding deleted)', async () => {
            const tenants = await tenantService.findAll(false); // Exclude deleted

            expect(Array.isArray(tenants)).toBe(true);
            const testTenant = tenants.find((t: Tenant) => t.id === createdTenantId);
            expect(testTenant).toBeDefined();
            expect(testTenant.isDeleted).toBe(false);
        });

        it('should retrieve a specific tenant by ID', async () => {
            const tenant = await tenantService.findOne(createdTenantId, false);

            expect(tenant.id).toBe(createdTenantId);
            expect(tenant.name).toBe('Test Tenant Production');
            expect(tenant).not.toHaveProperty('dbPassword');
        });

        it('should update tenant information', async () => {
            const updateDto: UpdateTenantDto = {
                name: 'Updated Test Tenant',
                contactEmail: 'updated@testtenant.com',
                city: 'Los Angeles',
            };

            const updatedTenant = await tenantService.update(createdTenantId, updateDto, 'super-admin-test');

            expect(updatedTenant.name).toBe(updateDto.name);
            expect(updatedTenant.contactEmail).toBe(updateDto.contactEmail);
            expect(updatedTenant.city).toBe(updateDto.city);
        });

        it('should verify tenant admin user was created in tenant database', async () => {
            const tenant = await tenantService.findOne(createdTenantId, false);
            const schemaUser = configService.get<string>('DB_SCHEMA_USER') || 'user';

            // Connect to tenant database
            const tenantDataSource = new DataSource({
                type: 'postgres',
                host: configService.get<string>('DB_HOST'),
                port: parseInt(configService.get<string>('DB_PORT')!),
                username: tenant.dbUsername,
                password: tenant.dbPassword,
                database: tenant.dbName,
                schema: schemaUser,
            });

            await tenantDataSource.initialize();

            const userResult = await tenantDataSource.query(
                `SELECT id, email, first_name, last_name FROM "${schemaUser}"."users" WHERE email = $1`,
                [createdTenantAdminEmail]
            );

            expect(userResult.length).toBeGreaterThan(0);
            expect(userResult[0].email).toBe(createdTenantAdminEmail);

            // Verify ADMIN role is assigned
            const roleResult = await tenantDataSource.query(
                `SELECT r.name FROM "${schemaUser}"."roles" r
                 INNER JOIN "${schemaUser}"."user_roles" ur ON r.id = ur.role_id
                 WHERE ur.user_id = $1 AND r.name = 'ADMIN'`,
                [userResult[0].id]
            );

            expect(roleResult.length).toBeGreaterThan(0);
            expect(roleResult[0].name).toBe('ADMIN');

            await tenantDataSource.destroy();
        });
    });

    describe('3. Tenant Suspend/Activate Operations', () => {
        let suspendTestTenantId: string;
        let suspendTestAdminEmail: string;
        let suspendTestAdminPassword: string;

        beforeEach(async () => {
            // Create a new tenant for suspend/activate tests
            const createTenantDto: CreateTenantDto = {
                name: 'Suspend Test Tenant',
                subDomain: `suspend-test-${Date.now()}`,
                adminEmail: `suspend-admin-${Date.now()}@test.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Suspend',
                adminLastName: 'Test',
                adminMobileNumber: '+1234567892',
                adminUserName: `suspend-admin-${Date.now()}`,
            };

            const tenant = await tenantService.create(createTenantDto, 'super-admin-test');
            suspendTestTenantId = tenant.id;
            suspendTestAdminEmail = createTenantDto.adminEmail;
            suspendTestAdminPassword = createTenantDto.adminPassword;
        });

        afterEach(async () => {
            // Clean up suspend test tenant
            if (suspendTestTenantId) {
                try {
                    const tenant = await tenantService.findOne(suspendTestTenantId, true);
                    if (tenant && !tenant.isDeleted) {
                        await tenantService.remove(suspendTestTenantId, 'test-cleanup');
                    }
                } catch (error) {
                    // Ignore cleanup errors
                }
            }
        });

        it('should suspend an active tenant', async () => {
            const suspendedTenant = await tenantService.suspend(suspendTestTenantId, 'super-admin-test');

            expect(suspendedTenant.status).toBe(TenantStatus.INACTIVE);
            expect(suspendedTenant.id).toBe(suspendTestTenantId);
        });

        it('should prevent access to suspended tenant', async () => {
            // Suspend the tenant first
            await tenantService.suspend(suspendTestTenantId, 'super-admin-test');

            // Try to login as tenant admin - should fail
            const loginDto: LoginDto = {
                email: suspendTestAdminEmail,
                password: suspendTestAdminPassword,
            };

            await expect(
                authService.validateUser(suspendTestTenantId, loginDto)
            ).rejects.toThrow();
        });

        it('should activate a suspended tenant', async () => {
            // First suspend
            await tenantService.suspend(suspendTestTenantId, 'super-admin-test');

            // Then activate
            const activatedTenant = await tenantService.activate(suspendTestTenantId, 'super-admin-test');

            expect(activatedTenant.status).toBe(TenantStatus.ACTIVE);
        });

        it('should not allow suspending an already suspended tenant', async () => {
            // Suspend first
            await tenantService.suspend(suspendTestTenantId, 'super-admin-test');

            // Try to suspend again - should fail
            await expect(
                tenantService.suspend(suspendTestTenantId, 'super-admin-test')
            ).rejects.toThrow(BadRequestException);
        });

        it('should not allow activating an already active tenant', async () => {
            // Tenant is already active, try to activate again
            await expect(
                tenantService.activate(suspendTestTenantId, 'super-admin-test')
            ).rejects.toThrow(BadRequestException);
        });
    });

    describe('4. Tenant Soft Delete', () => {
        let deleteTestTenantId: string;
        let deleteTestAdminEmail: string;
        let deleteTestAdminPassword: string;

        beforeEach(async () => {
            // Create a new tenant for delete tests
            const createTenantDto: CreateTenantDto = {
                name: 'Delete Test Tenant',
                subDomain: `delete-test-${Date.now()}`,
                adminEmail: `delete-admin-${Date.now()}@test.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Delete',
                adminLastName: 'Test',
                adminMobileNumber: '+1234567893',
                adminUserName: `delete-admin-${Date.now()}`,
            };

            const tenant = await tenantService.create(createTenantDto, 'super-admin-test');
            deleteTestTenantId = tenant.id;
            deleteTestAdminEmail = createTenantDto.adminEmail;
            deleteTestAdminPassword = createTenantDto.adminPassword;
        });

        it('should soft delete a tenant (mark as deleted)', async () => {
            const deletedTenant = await tenantService.remove(deleteTestTenantId, 'super-admin-test');

            expect(deletedTenant.isDeleted).toBe(true);
            expect(deletedTenant.id).toBe(deleteTestTenantId);
        });

        it('should prevent access to deleted tenant', async () => {
            // Soft delete the tenant
            await tenantService.remove(deleteTestTenantId, 'super-admin-test');

            // Try to login as tenant admin - should fail
            const loginDto: LoginDto = {
                email: deleteTestAdminEmail,
                password: deleteTestAdminPassword,
            };

            await expect(
                authService.validateUser(deleteTestTenantId, loginDto)
            ).rejects.toThrow();
        });

        it('should not allow updating a deleted tenant', async () => {
            // Soft delete first
            await tenantService.remove(deleteTestTenantId, 'super-admin-test');

            // Try to update - should fail
            const updateDto: UpdateTenantDto = { name: 'Updated Name' };
            await expect(
                tenantService.update(deleteTestTenantId, updateDto, 'super-admin-test')
            ).rejects.toThrow(NotFoundException);
        });

        it('should not retrieve deleted tenants by default', async () => {
            // Soft delete the tenant
            await tenantService.remove(deleteTestTenantId, 'super-admin-test');

            // Try to retrieve it - should not find it (soft deleted)
            await expect(
                tenantService.findOne(deleteTestTenantId, false)
            ).rejects.toThrow(NotFoundException);
        });

        it('should retrieve deleted tenant when includeDeleted is true', async () => {
            // Soft delete the tenant
            await tenantService.remove(deleteTestTenantId, 'super-admin-test');

            // Retrieve with includeDeleted = true
            const deletedTenant = await tenantService.findOne(deleteTestTenantId, true);

            expect(deletedTenant.id).toBe(deleteTestTenantId);
            expect(deletedTenant.isDeleted).toBe(true);
        });
    });

    describe('5. Tenant Admin Login and Role Verification', () => {
        let loginTestTenantId: string;
        let loginTestAdminEmail: string;
        let loginTestAdminPassword: string;

        beforeEach(async () => {
            // Create a new tenant for admin login tests
            const createTenantDto: CreateTenantDto = {
                name: 'Admin Login Test Tenant',
                subDomain: `admin-login-test-${Date.now()}`,
                adminEmail: `admin-login-${Date.now()}@test.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Admin',
                adminLastName: 'Login',
                adminMobileNumber: '+1234567894',
                adminUserName: `admin-login-${Date.now()}`,
            };

            const tenant = await tenantService.create(createTenantDto, 'super-admin-test');
            loginTestTenantId = tenant.id;
            loginTestAdminEmail = createTenantDto.adminEmail;
            loginTestAdminPassword = createTenantDto.adminPassword;
        });

        afterEach(async () => {
            // Clean up login test tenant
            if (loginTestTenantId) {
                try {
                    const tenant = await tenantService.findOne(loginTestTenantId, true);
                    if (tenant && !tenant.isDeleted) {
                        await tenantService.remove(loginTestTenantId, 'test-cleanup');
                    }
                } catch (error) {
                    // Ignore cleanup errors
                }
            }
        });

        it('should allow tenant admin to login with correct credentials', async () => {
            const loginDto: LoginDto = {
                email: loginTestAdminEmail,
                password: loginTestAdminPassword,
            };

            const user = await authService.validateUser(loginTestTenantId, loginDto);
            expect(user).toBeDefined();
            expect(user.email).toBe(loginTestAdminEmail);

            const loginResult = await authService.login(user, loginTestTenantId);
            expect(loginResult).toHaveProperty('accessToken');
            expect(loginResult).toHaveProperty('user');
            expect(loginResult.user.email).toBe(loginTestAdminEmail);
        });

        it('should assign ADMIN role to tenant admin user', async () => {
            const loginDto: LoginDto = {
                email: loginTestAdminEmail,
                password: loginTestAdminPassword,
            };

            const user = await authService.validateUser(loginTestTenantId, loginDto);
            const loginResult = await authService.login(user, loginTestTenantId);

            expect(loginResult.roles).toContain('ADMIN');
            expect(loginResult.permissions).toContain('ALL');
        });

        it('should return roles and permissions in login response', async () => {
            const loginDto: LoginDto = {
                email: loginTestAdminEmail,
                password: loginTestAdminPassword,
            };

            const user = await authService.validateUser(loginTestTenantId, loginDto);
            const loginResult = await authService.login(user, loginTestTenantId);

            expect(loginResult).toHaveProperty('roles');
            expect(loginResult).toHaveProperty('permissions');
            expect(Array.isArray(loginResult.roles)).toBe(true);
            expect(Array.isArray(loginResult.permissions)).toBe(true);
            expect(loginResult.roles.length).toBeGreaterThan(0);
            expect(loginResult.permissions.length).toBeGreaterThan(0);
        });

        it('should prevent login with incorrect password', async () => {
            const loginDto: LoginDto = {
                email: loginTestAdminEmail,
                password: 'WrongPassword123',
            };

            await expect(
                authService.validateUser(loginTestTenantId, loginDto)
            ).rejects.toThrow();
        });

        it('should prevent login for non-existent user', async () => {
            const loginDto: LoginDto = {
                email: 'nonexistent@test.com',
                password: 'SomePassword123',
            };

            await expect(
                authService.validateUser(loginTestTenantId, loginDto)
            ).rejects.toThrow();
        });
    });

    describe('6. Edge Cases and Error Handling', () => {
        it('should return 404 for non-existent tenant', async () => {
            const fakeId = '00000000-0000-0000-0000-000000000000';
            await expect(
                tenantService.findOne(fakeId, false)
            ).rejects.toThrow(NotFoundException);
        });

        it('should prevent creating tenant with duplicate subdomain', async () => {
            const createTenantDto: CreateTenantDto = {
                name: 'Duplicate Subdomain Test',
                subDomain: `duplicate-${Date.now()}`,
                adminEmail: `dup-${Date.now()}@test.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Dup',
                adminLastName: 'Test',
                adminMobileNumber: '+1234567895',
                adminUserName: `dup-${Date.now()}`,
            };

            // Create first tenant
            const firstTenant = await tenantService.create(createTenantDto, 'super-admin-test');

            // Try to create another with same subdomain - should fail
            await expect(
                tenantService.create(createTenantDto, 'super-admin-test')
            ).rejects.toThrow(BadRequestException);

            // Clean up
            await tenantService.remove(firstTenant.id, 'test-cleanup');
        });

        it('should handle tenant status transitions correctly', async () => {
            const createTenantDto: CreateTenantDto = {
                name: 'Status Transition Test',
                subDomain: `status-test-${Date.now()}`,
                adminEmail: `status-${Date.now()}@test.com`,
                adminPassword: 'Admin@123456',
                adminFirstName: 'Status',
                adminLastName: 'Test',
                adminMobileNumber: '+1234567896',
                adminUserName: `status-${Date.now()}`,
            };

            const tenant = await tenantService.create(createTenantDto, 'super-admin-test');
            expect(tenant.status).toBe(TenantStatus.ACTIVE);

            // Suspend
            const suspended = await tenantService.suspend(tenant.id, 'super-admin-test');
            expect(suspended.status).toBe(TenantStatus.INACTIVE);

            // Activate
            const activated = await tenantService.activate(tenant.id, 'super-admin-test');
            expect(activated.status).toBe(TenantStatus.ACTIVE);

            // Clean up
            await tenantService.remove(tenant.id, 'test-cleanup');
        });
    });
});
