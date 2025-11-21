import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { DataSource, Repository } from 'typeorm';
import { AuthService } from './auth.service';
import { AuthToken } from '../entities/auth.token';
import { LoginDto } from '../dto/login.dto';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
    let service: AuthService;
    let httpService: jest.Mocked<HttpService>;
    let jwtService: jest.Mocked<JwtService>;
    let configService: jest.Mocked<ConfigService>;
    let tenantConnectionFactory: jest.Mock;
    let authTokenRepo: jest.Mocked<Repository<AuthToken>>;

    beforeEach(async () => {
        const mockHttpService = {
            get: jest.fn(),
            post: jest.fn(),
        };

        const mockJwtService = {
            sign: jest.fn(),
            verify: jest.fn(),
        };

        const mockConfigService = {
            get: jest.fn((key: string) => {
                const config: Record<string, any> = {
                    JWT_EXPIRES_IN: '1h',
                    JWT_SECRET: 'test-secret',
                };
                return config[key];
            }),
        };

        const mockAuthTokenRepo = {
            create: jest.fn(),
            save: jest.fn(),
        };

        const mockDataSource = {
            getRepository: jest.fn(() => mockAuthTokenRepo),
        };

        tenantConnectionFactory = jest.fn().mockResolvedValue(mockDataSource);

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: HttpService,
                    useValue: mockHttpService,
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
                    provide: 'TENANT_CONNECTION_FACTORY',
                    useValue: tenantConnectionFactory,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        httpService = module.get(HttpService);
        jwtService = module.get(JwtService);
        configService = module.get(ConfigService);
        authTokenRepo = mockAuthTokenRepo;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('validateUser', () => {
        const loginDto: LoginDto = {
            email: 'user@test.com',
            password: 'password123',
        };

        it('should validate user with correct credentials', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'user@test.com',
                password: 'hashed-password',
                isActive: true,
                isDeleted: false,
            };

            httpService.get.mockReturnValue(of({ data: mockUser }));
            jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(true as never);

            const result = await service.validateUser('tenant-123', loginDto);

            expect(result).toEqual(mockUser);
            expect(httpService.get).toHaveBeenCalledWith(
                expect.stringContaining('user@test.com'),
                expect.objectContaining({
                    headers: { 'X-Tenant-ID': 'tenant-123' },
                }),
            );
        });

        it('should throw UnauthorizedException for invalid password', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'user@test.com',
                password: 'hashed-password',
            };

            httpService.get.mockReturnValue(of({ data: mockUser }));
            jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(false as never);

            await expect(service.validateUser('tenant-123', loginDto)).rejects.toThrow(
                HttpException,
            );
        });

        it('should throw UnauthorizedException for non-existent user', async () => {
            httpService.get.mockReturnValue(
                throwError(() => ({
                    response: { status: 404, data: { message: 'User not found' } },
                })),
            );

            await expect(service.validateUser('tenant-123', loginDto)).rejects.toThrow(
                HttpException,
            );
        });
    });

    describe('login', () => {
        const mockUser = {
            id: 'user-123',
            email: 'user@test.com',
            firstName: 'John',
            lastName: 'Doe',
            userName: 'johndoe',
            fullName: 'John Doe',
            mobileNumber: '1234567890',
            isActive: true,
            isFirstLogin: false,
        };

        it('should generate JWT token and return login response', async () => {
            const mockRoles = [{ id: 'role-1', name: 'BUYER', description: 'Buyer role' }];
            const mockPermissions = ['READ', 'CREATE'];

            // Mock getUserRolesAndPermissions - need to mock both connections
            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce(mockRoles) // roles
                    .mockResolvedValueOnce(mockPermissions.map(p => ({ name: p }))), // permissions
            };

            const mockAuthConn = {
                getRepository: jest.fn(() => authTokenRepo),
            };

            tenantConnectionFactory
                .mockResolvedValueOnce(mockAuthConn) // For auth schema
                .mockResolvedValueOnce(mockUserConn); // For user schema

            jwtService.sign.mockReturnValue('jwt-token');
            authTokenRepo.create.mockReturnValue({} as AuthToken);
            authTokenRepo.save.mockResolvedValue({} as AuthToken);

            const result = await service.login(mockUser, 'tenant-123');

            expect(result).toHaveProperty('access_token', 'jwt-token');
            expect(result).toHaveProperty('token_type', 'Bearer');
            expect(result).toHaveProperty('user');
            expect(result).toHaveProperty('roles');
            expect(result).toHaveProperty('permissions');
            expect(result.user.isFirstLogin).toBe(false);
        });

        it('should include isFirstLogin flag in response', async () => {
            const userWithFirstLogin = { ...mockUser, isFirstLogin: true };
            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce([]) // roles
                    .mockResolvedValueOnce([]), // permissions
            };

            const mockAuthConn = {
                getRepository: jest.fn(() => authTokenRepo),
            };

            tenantConnectionFactory
                .mockResolvedValueOnce(mockAuthConn) // For auth schema
                .mockResolvedValueOnce(mockUserConn); // For user schema

            jwtService.sign.mockReturnValue('jwt-token');
            authTokenRepo.create.mockReturnValue({} as AuthToken);
            authTokenRepo.save.mockResolvedValue({} as AuthToken);

            const result = await service.login(userWithFirstLogin, 'tenant-123');

            expect(result.user.isFirstLogin).toBe(true);
        });
    });

    describe('changePassword', () => {
        it('should change password successfully', async () => {
            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce([{
                        id: 'user-123',
                        password: 'old-hashed-password',
                        is_first_login: true,
                    }])
                    .mockResolvedValueOnce([]), // update query
            };

            tenantConnectionFactory.mockResolvedValueOnce(mockUserConn);
            jest.spyOn(bcrypt, 'hash').mockResolvedValueOnce('new-hashed-password' as never);

            await service.changePassword('tenant-123', 'user-123', 'old-password', 'new-password');

            expect(mockUserConn.query).toHaveBeenCalledTimes(2);
            expect(bcrypt.hash).toHaveBeenCalledWith('new-password', 10);
        });

        it('should skip current password check on first login', async () => {
            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce([{
                        id: 'user-123',
                        password: 'temp-password',
                        is_first_login: true,
                    }])
                    .mockResolvedValueOnce([]),
            };

            tenantConnectionFactory.mockResolvedValueOnce(mockUserConn);
            jest.spyOn(bcrypt, 'hash').mockResolvedValueOnce('new-hashed-password' as never);

            await service.changePassword('tenant-123', 'user-123', 'any-password', 'new-password');

            // Should not call bcrypt.compare for first login
            expect(bcrypt.compare).not.toHaveBeenCalled();
        });
    });

    describe('signup', () => {
        it('should signup new BUYER and auto-login', async () => {
            const signupDto = {
                email: 'buyer@test.com',
                password: 'password123',
                firstName: 'Buyer',
                lastName: 'User',
                mobileNumber: '1234567890',
                userName: 'buyeruser',
            };

            const createdUser = {
                id: 'user-123',
                ...signupDto,
            };

            httpService.post.mockReturnValue(of({ data: createdUser }));

            // Mock login flow
            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce([])
                    .mockResolvedValueOnce([]),
            };

            tenantConnectionFactory
                .mockResolvedValueOnce({ getRepository: jest.fn(() => authTokenRepo) })
                .mockResolvedValueOnce(mockUserConn);

            jwtService.sign.mockReturnValue('jwt-token');
            authTokenRepo.create.mockReturnValue({} as AuthToken);
            authTokenRepo.save.mockResolvedValue({} as AuthToken);

            const result = await service.signup('tenant-123', signupDto);

            expect(result).toHaveProperty('access_token');
            expect(httpService.post).toHaveBeenCalledWith(
                expect.stringContaining('/users/signup'),
                signupDto,
                expect.objectContaining({
                    headers: { 'X-Tenant-ID': 'tenant-123' },
                }),
            );
        });
    });

    describe('oauthSignup', () => {
        it('should signup BUYER via OAuth and auto-login', async () => {
            const oauthDto = {
                provider: 'google' as const,
                oauthId: 'google-123',
                email: 'buyer@gmail.com',
                firstName: 'Buyer',
                lastName: 'User',
            };

            const createdUser = {
                id: 'user-123',
                ...oauthDto,
            };

            httpService.post.mockReturnValue(of({ data: createdUser }));

            const mockUserConn = {
                query: jest.fn()
                    .mockResolvedValueOnce([]) // roles
                    .mockResolvedValueOnce([]), // permissions
            };

            const mockAuthConn = {
                getRepository: jest.fn(() => authTokenRepo),
            };

            tenantConnectionFactory
                .mockResolvedValueOnce(mockAuthConn) // For auth schema
                .mockResolvedValueOnce(mockUserConn); // For user schema

            jwtService.sign.mockReturnValue('jwt-token');
            authTokenRepo.create.mockReturnValue({} as AuthToken);
            authTokenRepo.save.mockResolvedValue({} as AuthToken);

            const result = await service.oauthSignup('tenant-123', oauthDto);

            expect(result).toHaveProperty('access_token');
            expect(httpService.post).toHaveBeenCalledWith(
                expect.stringContaining('/users/oauth-signup'),
                oauthDto,
                expect.objectContaining({
                    headers: { 'X-Tenant-ID': 'tenant-123' },
                }),
            );
        });
    });
});

