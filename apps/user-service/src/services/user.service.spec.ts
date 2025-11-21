import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { UserService } from './user.service';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { NotFoundException, HttpException, HttpStatus, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('UserService', () => {
    let service: UserService;
    let tenantConnectionFactory: jest.Mock;
    let userRepo: jest.Mocked<Repository<User>>;
    let roleRepo: jest.Mocked<Repository<Role>>;

    beforeEach(async () => {
        const mockUserRepo = {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
            query: jest.fn(),
        };

        const mockRoleRepo = {
            findOne: jest.fn(),
        };

        const mockDataSource = {
            getRepository: jest.fn((entity: any) => {
                if (entity === User) return mockUserRepo;
                if (entity === Role) return mockRoleRepo;
                return mockUserRepo;
            }),
            query: jest.fn(),
        };

        tenantConnectionFactory = jest.fn().mockResolvedValue(mockDataSource);

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                {
                    provide: 'TENANT_CONNECTION_FACTORY',
                    useValue: tenantConnectionFactory,
                },
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
        userRepo = mockUserRepo;
        roleRepo = mockRoleRepo;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('signup', () => {
        const signupDto = {
            email: 'buyer@test.com',
            password: 'password123',
            firstName: 'Buyer',
            lastName: 'User',
            mobileNumber: '1234567890',
            userName: 'buyeruser',
        };

        it('should create new BUYER user successfully', async () => {
            userRepo.findOne.mockResolvedValueOnce(null); // User doesn't exist
            userRepo.create.mockReturnValue({
                id: 'user-123',
                ...signupDto,
            } as User);
            userRepo.save.mockResolvedValueOnce({
                id: 'user-123',
                ...signupDto,
                password: 'hashed-password',
            } as User);

            roleRepo.findOne.mockResolvedValueOnce({
                id: 'role-123',
                name: 'BUYER',
            } as Role);

            jest.spyOn(bcrypt, 'hash').mockResolvedValueOnce('hashed-password' as never);

            const result = await service.signup('tenant-123', signupDto);

            expect(userRepo.findOne).toHaveBeenCalled();
            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(userRepo.save).toHaveBeenCalledTimes(2); // Once for user, once for role
            expect(result.password).toBe('****');
        });

        it('should throw ConflictException if user already exists', async () => {
            userRepo.findOne.mockResolvedValueOnce({
                id: 'existing-user',
                email: 'buyer@test.com',
            } as User);

            await expect(service.signup('tenant-123', signupDto)).rejects.toThrow(
                ConflictException,
            );
        });

        it('should assign BUYER role to new user', async () => {
            userRepo.findOne.mockResolvedValueOnce(null);
            userRepo.create.mockReturnValue({ id: 'user-123' } as User);
            userRepo.save.mockResolvedValueOnce({ id: 'user-123', roles: [] } as User);

            const buyerRole = { id: 'role-123', name: 'BUYER' } as Role;
            roleRepo.findOne.mockResolvedValueOnce(buyerRole);

            jest.spyOn(bcrypt, 'hash').mockResolvedValueOnce('hashed' as never);

            await service.signup('tenant-123', signupDto);

            expect(roleRepo.findOne).toHaveBeenCalledWith({ where: { name: 'BUYER' } });
            expect(userRepo.save).toHaveBeenCalledWith(
                expect.objectContaining({ roles: [buyerRole] }),
            );
        });
    });

    describe('oauthSignup', () => {
        const oauthDto = {
            provider: 'google' as const,
            oauthId: 'google-123',
            email: 'buyer@gmail.com',
            firstName: 'Buyer',
            lastName: 'User',
        };

        it('should create new BUYER user via OAuth', async () => {
            userRepo.findOne.mockResolvedValueOnce(null); // User doesn't exist
            userRepo.create.mockReturnValue({
                id: 'user-123',
                ...oauthDto,
            } as User);
            userRepo.save.mockResolvedValueOnce({
                id: 'user-123',
                ...oauthDto,
                password: '',
            } as User);

            roleRepo.findOne.mockResolvedValueOnce({
                id: 'role-123',
                name: 'BUYER',
            } as Role);

            const result = await service.oauthSignup('tenant-123', oauthDto);

            expect(userRepo.save).toHaveBeenCalled();
            expect(result.oauthProvider).toBe('google');
            expect(result.oauthId).toBe('google-123');
            expect(result.password).toBe(''); // OAuth users don't have passwords
        });

        it('should link OAuth to existing user if email matches', async () => {
            const existingUser = {
                id: 'user-123',
                email: 'buyer@gmail.com',
                oauthId: null,
                oauthProvider: null,
            } as User;

            userRepo.findOne.mockResolvedValueOnce(existingUser);
            userRepo.save.mockResolvedValueOnce({
                ...existingUser,
                oauthId: 'google-123',
                oauthProvider: 'google',
            } as User);

            const result = await service.oauthSignup('tenant-123', oauthDto);

            expect(result.oauthId).toBe('google-123');
            expect(result.oauthProvider).toBe('google');
        });

        it('should auto-generate username if not provided', async () => {
            const oauthDtoWithoutUsername = {
                ...oauthDto,
                userName: undefined,
            };

            userRepo.findOne.mockResolvedValueOnce(null);
            userRepo.create.mockReturnValue({} as User);
            userRepo.save.mockResolvedValueOnce({} as User);
            roleRepo.findOne.mockResolvedValueOnce({} as Role);

            await service.oauthSignup('tenant-123', oauthDtoWithoutUsername);

            expect(userRepo.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    userName: expect.stringContaining('buyer_user'),
                }),
            );
        });
    });

    describe('findOneByEmail', () => {
        it('should return user by email', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'user@test.com',
                isActive: true,
                isDeleted: false,
            } as User;

            userRepo.findOne.mockResolvedValueOnce(mockUser);

            const result = await service.findOneByEmail('tenant-123', 'user@test.com');

            expect(result).toEqual(mockUser);
            expect(userRepo.findOne).toHaveBeenCalledWith({
                where: { email: 'user@test.com' },
                relations: ['roles', 'permissions'],
            });
        });

        it('should throw NotFoundException if user not found', async () => {
            userRepo.findOne.mockResolvedValueOnce(null);

            await expect(
                service.findOneByEmail('tenant-123', 'nonexistent@test.com'),
            ).rejects.toThrow(NotFoundException);
        });

        it('should throw ForbiddenException if user is inactive', async () => {
            const inactiveUser = {
                id: 'user-123',
                email: 'user@test.com',
                isActive: false,
                isDeleted: false,
            } as User;

            userRepo.findOne.mockResolvedValueOnce(inactiveUser);

            await expect(service.findOneByEmail('tenant-123', 'user@test.com')).rejects.toThrow(
                HttpException,
            );
        });
    });
});

