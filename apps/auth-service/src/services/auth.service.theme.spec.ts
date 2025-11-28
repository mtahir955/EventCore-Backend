import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { DataSource, Repository } from 'typeorm';
import { AuthService } from './auth.service';
import { AuthToken } from '../entities/auth.token';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService - Theme in Login Response', () => {
    let service: AuthService;
    let tenantConnectionFactory: jest.Mock;
    let jwtService: jest.Mocked<JwtService>;
    let configService: jest.Mocked<ConfigService>;
    let authTokenRepo: jest.Mocked<Repository<AuthToken>>;

    beforeEach(async () => {
        const mockJwtService = {
            sign: jest.fn().mockReturnValue('mock-jwt-token'),
            verify: jest.fn(),
        };

        const mockConfigService = {
            get: jest.fn((key: string) => {
                const config: Record<string, any> = {
                    JWT_EXPIRES_IN: '1h',
                    JWT_SECRET: 'test-secret',
                    DB_SCHEMA_USER: 'user',
                    DB_SCHEMA_AUTH: 'auth',
                };
                return config[key];
            }),
        };

        const mockHttpService = {
            get: jest.fn(),
            post: jest.fn(),
        };

        const mockAuthTokenRepo = {
            create: jest.fn(),
            save: jest.fn(),
        };

        const mockUserDataSource = {
            query: jest.fn(),
        };

        const mockAuthDataSource = {
            getRepository: jest.fn(() => mockAuthTokenRepo),
        };

        tenantConnectionFactory = jest.fn().mockImplementation((tenantId: string, schema: string) => {
            if (schema === 'user') {
                return Promise.resolve(mockUserDataSource);
            }
            return Promise.resolve(mockAuthDataSource);
        });

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: 'TENANT_CONNECTION_FACTORY',
                    useValue: tenantConnectionFactory,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: HttpService,
                    useValue: mockHttpService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        jwtService = mockJwtService as any;
        configService = mockConfigService as any;
        authTokenRepo = mockAuthTokenRepo as any;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('login - theme in response', () => {
        const tenantId = 'test-tenant-id';
        const mockUser = {
            id: 'user-123',
            email: 'test@example.com',
            userName: 'testuser',
            fullName: 'Test User',
            firstName: 'Test',
            middleName: null,
            lastName: 'User',
            mobileNumber: '1234567890',
            isActive: true,
            isFirstLogin: false,
            theme: 'light',
            password: 'hashed-password',
        };

        it('should include theme in login response when user has light theme', async () => {
            const mockUserDataSource = await tenantConnectionFactory(tenantId, 'user');
            mockUserDataSource.query
                .mockResolvedValueOnce([{ id: 'role-1', name: 'BUYER', description: 'Buyer role' }])
                .mockResolvedValueOnce([{ id: 'perm-1', name: 'READ' }]);

            const result = await service.login(mockUser, tenantId);

            expect(result.user.theme).toBe('light');
            expect(result.user).toHaveProperty('theme');
        });

        it('should include theme in login response when user has dark theme', async () => {
            const darkThemeUser = {
                ...mockUser,
                theme: 'dark',
            };

            const mockUserDataSource = await tenantConnectionFactory(tenantId, 'user');
            mockUserDataSource.query
                .mockResolvedValueOnce([{ id: 'role-1', name: 'BUYER', description: 'Buyer role' }])
                .mockResolvedValueOnce([{ id: 'perm-1', name: 'READ' }]);

            const result = await service.login(darkThemeUser, tenantId);

            expect(result.user.theme).toBe('dark');
        });

        it('should default to light theme if user theme is null', async () => {
            const userWithoutTheme = {
                ...mockUser,
                theme: null as any,
            };

            const mockUserDataSource = await tenantConnectionFactory(tenantId, 'user');
            mockUserDataSource.query
                .mockResolvedValueOnce([{ id: 'role-1', name: 'BUYER', description: 'Buyer role' }])
                .mockResolvedValueOnce([{ id: 'perm-1', name: 'READ' }]);

            const result = await service.login(userWithoutTheme, tenantId);

            expect(result.user.theme).toBe('light'); // Default fallback
        });

        it('should default to light theme if user theme is undefined', async () => {
            const userWithoutTheme = {
                ...mockUser,
                theme: undefined as any,
            };

            const mockUserDataSource = await tenantConnectionFactory(tenantId, 'user');
            mockUserDataSource.query
                .mockResolvedValueOnce([{ id: 'role-1', name: 'BUYER', description: 'Buyer role' }])
                .mockResolvedValueOnce([{ id: 'perm-1', name: 'READ' }]);

            const result = await service.login(userWithoutTheme, tenantId);

            expect(result.user.theme).toBe('light'); // Default fallback
        });
    });
});

