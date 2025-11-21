import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { SuperAdminService } from './super-admin.service';
import * as bcrypt from 'bcrypt';

describe('SuperAdminService', () => {
    let service: SuperAdminService;
    let dataSource: jest.Mocked<DataSource>;
    let configService: jest.Mocked<ConfigService>;

    beforeEach(async () => {
        const mockDataSource = {
            query: jest.fn(),
        };

        const mockConfigService = {
            get: jest.fn((key: string) => {
                const config: Record<string, any> = {
                    DB_SCHEMA_USER: 'user',
                };
                return config[key];
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SuperAdminService,
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
            ],
        }).compile();

        service = module.get<SuperAdminService>(SuperAdminService);
        dataSource = module.get(DataSource);
        configService = module.get(ConfigService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('ensureDefaultSuperAdmin', () => {
        it('should create super admin if not exists', async () => {
            // Mock: user doesn't exist
            dataSource.query.mockResolvedValueOnce([]);
            
            // Mock: user creation
            dataSource.query.mockResolvedValueOnce([{ id: 'user-123' }]);
            
            // Mock: permission linking
            dataSource.query.mockResolvedValueOnce([]);
            
            // Mock: role linking
            dataSource.query.mockResolvedValueOnce([]);

            await service.ensureDefaultSuperAdmin();

            expect(dataSource.query).toHaveBeenCalledTimes(4);
            expect(dataSource.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT id FROM'),
                expect.arrayContaining([expect.stringContaining('@event-core.com')]),
            );
        });

        it('should not create super admin if already exists', async () => {
            // Mock: user already exists
            dataSource.query.mockResolvedValueOnce([{ id: 'existing-user' }]);

            await service.ensureDefaultSuperAdmin();

            expect(dataSource.query).toHaveBeenCalledTimes(1);
            expect(dataSource.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT id FROM'),
                expect.any(Array),
            );
        });

        it('should hash password before storing', async () => {
            const hashSpy = jest.spyOn(bcrypt, 'hash');
            hashSpy.mockResolvedValueOnce('hashed-password' as never);

            dataSource.query.mockResolvedValueOnce([]); // User doesn't exist
            dataSource.query.mockResolvedValueOnce([{ id: 'user-123' }]); // User created
            dataSource.query.mockResolvedValueOnce([]); // Permission linked
            dataSource.query.mockResolvedValueOnce([]); // Role linked

            await service.ensureDefaultSuperAdmin();

            expect(hashSpy).toHaveBeenCalledWith(expect.any(String), 10);
            hashSpy.mockRestore();
        });
    });
});

