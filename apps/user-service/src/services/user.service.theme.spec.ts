import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { UserService } from './user.service';
import { User } from '../entities/user.entity';
import { UpdateThemeDto } from '../dto/update-theme.dto';
import { NotFoundException, HttpException, HttpStatus } from '@nestjs/common';

describe('UserService - Theme Management', () => {
    let service: UserService;
    let tenantConnectionFactory: jest.Mock;
    let userRepo: jest.Mocked<Repository<User>>;

    beforeEach(async () => {
        const mockUserRepo = {
            findOne: jest.fn(),
            save: jest.fn(),
        };

        const mockDataSource = {
            getRepository: jest.fn((entity: any) => {
                if (entity === User) return mockUserRepo;
                return mockUserRepo;
            }),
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
        userRepo = mockUserRepo as any;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('updateTheme', () => {
        const tenantId = 'test-tenant-id';
        const userId = 'user-123';
        const updateThemeDto: UpdateThemeDto = { theme: 'dark' };

        it('should update user theme successfully', async () => {
            const mockUser = {
                id: userId,
                email: 'test@example.com',
                theme: 'light',
                password: 'hashed-password',
            } as User;

            const updatedUser = {
                ...mockUser,
                theme: 'dark',
            } as User;

            userRepo.findOne.mockResolvedValueOnce(mockUser);
            userRepo.save.mockResolvedValueOnce(updatedUser);

            const result = await service.updateTheme(tenantId, userId, updateThemeDto);

            expect(tenantConnectionFactory).toHaveBeenCalledWith(tenantId, 'user');
            expect(userRepo.findOne).toHaveBeenCalledWith({ where: { id: userId } });
            expect(userRepo.save).toHaveBeenCalledWith(
                expect.objectContaining({ theme: 'dark' }),
            );
            expect(result.theme).toBe('dark');
            expect(result.message).toBe('Theme updated successfully');
            expect(result.password).toBe('****');
        });

        it('should update theme from dark to light', async () => {
            const mockUser = {
                id: userId,
                email: 'test@example.com',
                theme: 'dark',
                password: 'hashed-password',
            } as User;

            const updatedUser = {
                ...mockUser,
                theme: 'light',
            } as User;

            userRepo.findOne.mockResolvedValueOnce(mockUser);
            userRepo.save.mockResolvedValueOnce(updatedUser);

            const result = await service.updateTheme(tenantId, userId, { theme: 'light' });

            expect(result.theme).toBe('light');
            expect(userRepo.save).toHaveBeenCalledWith(
                expect.objectContaining({ theme: 'light' }),
            );
        });

        it('should throw NotFoundException if user not found', async () => {
            userRepo.findOne.mockResolvedValueOnce(null);

            await expect(
                service.updateTheme(tenantId, userId, updateThemeDto),
            ).rejects.toThrow(NotFoundException);

            expect(userRepo.findOne).toHaveBeenCalled();
            expect(userRepo.save).not.toHaveBeenCalled();
        });

        it('should handle database errors gracefully', async () => {
            const mockUser = {
                id: userId,
                email: 'test@example.com',
                theme: 'light',
            } as User;

            userRepo.findOne.mockResolvedValueOnce(mockUser);
            userRepo.save.mockRejectedValueOnce(new Error('Database connection failed'));

            await expect(
                service.updateTheme(tenantId, userId, updateThemeDto),
            ).rejects.toThrow(HttpException);

            expect(userRepo.save).toHaveBeenCalled();
        });

        it('should handle tenant suspension errors', async () => {
            const mockUser = {
                id: userId,
                email: 'test@example.com',
                theme: 'light',
            } as User;

            userRepo.findOne.mockResolvedValueOnce(mockUser);
            userRepo.save.mockRejectedValueOnce(
                new Error('Tenant is suspended. Please contact administrator.'),
            );

            try {
                await service.updateTheme(tenantId, userId, updateThemeDto);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBeInstanceOf(HttpException);
                expect((error as HttpException).getStatus()).toBe(HttpStatus.FORBIDDEN);
            }
        });
    });
});

