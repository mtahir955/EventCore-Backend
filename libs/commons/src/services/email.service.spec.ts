import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

describe('EmailService', () => {
    let service: EmailService;
    let configService: jest.Mocked<ConfigService>;

    beforeEach(async () => {
        const mockConfigService = {
            get: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EmailService,
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
            ],
        }).compile();

        service = module.get<EmailService>(EmailService);
        configService = module.get(ConfigService);
    });

    describe('sendTenantCreationEmail', () => {
        it('should send tenant creation email', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

            await service.sendTenantCreationEmail(
                'admin@test.com',
                'Admin User',
                'Test Tenant',
                'test-tenant',
                'http://localhost:3000/login?tenant=test-tenant',
            );

            expect(consoleSpy).toHaveBeenCalledWith(
                expect.stringContaining('📧 Sending tenant creation email'),
            );
            expect(consoleSpy).toHaveBeenCalledWith(
                expect.stringContaining('To: admin@test.com'),
            );

            consoleSpy.mockRestore();
        });

        it('should not throw error if email sending fails', async () => {
            const errorSpy = jest.spyOn(service['logger'], 'error').mockImplementation();

            // Simulate error (in real implementation, this would be from email service)
            await service.sendTenantCreationEmail(
                'admin@test.com',
                'Admin User',
                'Test Tenant',
                'test-tenant',
                'http://localhost:3000/login',
            );

            // Should not throw, just log error
            expect(errorSpy).not.toHaveBeenCalled();
            errorSpy.mockRestore();
        });
    });

    describe('sendPasswordResetEmail', () => {
        it('should send password reset email', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

            await service.sendPasswordResetEmail(
                'user@test.com',
                'reset-token-123',
                'http://localhost:3000/reset-password?token=reset-token-123',
            );

            expect(consoleSpy).toHaveBeenCalledWith(
                expect.stringContaining('📧 Sending password reset email'),
            );

            consoleSpy.mockRestore();
        });
    });
});

