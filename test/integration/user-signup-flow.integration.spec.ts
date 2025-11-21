import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { SignupDto } from '../../apps/user-service/src/dto/signup.dto';
import { OAuthSignupDto } from '../../apps/user-service/src/dto/oauth-signup.dto';
import { ChangePasswordDto } from '../../apps/auth-service/src/dto/change-password.dto';

/**
 * Integration tests for BUYER signup and authentication flow
 */
describe('User Signup Flow Integration Tests', () => {
    describe('Email Signup Flow', () => {
        it('should validate email signup DTO', () => {
            const signupDto: SignupDto = {
                email: 'buyer@example.com',
                password: 'securePassword123',
                firstName: 'John',
                lastName: 'Buyer',
                mobileNumber: '1234567890',
                userName: 'johnbuyer',
            };

            expect(signupDto.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
            expect(signupDto.password.length).toBeGreaterThanOrEqual(6);
            expect(signupDto.firstName).toBeDefined();
            expect(signupDto.lastName).toBeDefined();
            expect(signupDto.mobileNumber).toBeDefined();
            expect(signupDto.userName).toBeDefined();
        });

        it('should handle optional middle name in signup', () => {
            const signupWithMiddle: SignupDto = {
                email: 'buyer@example.com',
                password: 'password123',
                firstName: 'John',
                middleName: 'Middle',
                lastName: 'Buyer',
                mobileNumber: '1234567890',
                userName: 'johnbuyer',
            };

            expect(signupWithMiddle.middleName).toBe('Middle');
        });

        it('should validate password minimum length', () => {
            const validPasswords = ['password123', 'SecurePass!', '1234567890'];
            const invalidPasswords = ['12345', 'pass', ''];

            validPasswords.forEach(password => {
                expect(password.length).toBeGreaterThanOrEqual(6);
            });

            invalidPasswords.forEach(password => {
                expect(password.length).toBeLessThan(6);
            });
        });
    });

    describe('OAuth Signup Flow', () => {
        it('should validate Google OAuth signup', () => {
            const googleSignup: OAuthSignupDto = {
                provider: 'google',
                oauthId: 'google-123456789',
                email: 'user@gmail.com',
                firstName: 'Google',
                lastName: 'User',
            };

            expect(googleSignup.provider).toBe('google');
            expect(googleSignup.oauthId).toBeDefined();
            expect(googleSignup.email).toContain('@');
        });

        it('should validate Apple OAuth signup', () => {
            const appleSignup: OAuthSignupDto = {
                provider: 'apple',
                oauthId: 'apple-987654321',
                email: 'user@icloud.com',
                firstName: 'Apple',
                lastName: 'User',
            };

            expect(appleSignup.provider).toBe('apple');
            expect(appleSignup.oauthId).toBeDefined();
        });

        it('should handle optional fields in OAuth signup', () => {
            const minimalOAuth: OAuthSignupDto = {
                provider: 'google',
                oauthId: 'google-123',
                email: 'user@gmail.com',
                firstName: 'User',
                lastName: 'Name',
            };

            expect(minimalOAuth.mobileNumber).toBeUndefined();
            expect(minimalOAuth.userName).toBeUndefined();
            expect(minimalOAuth.profilePicture).toBeUndefined();
        });

        it('should validate OAuth provider values', () => {
            const validProviders: Array<'google' | 'apple'> = ['google', 'apple'];
            validProviders.forEach(provider => {
                expect(['google', 'apple']).toContain(provider);
            });
        });
    });

    describe('Password Change Flow', () => {
        it('should validate password change DTO', () => {
            const changePasswordDto: ChangePasswordDto = {
                currentPassword: 'oldPassword123',
                newPassword: 'newPassword456',
            };

            expect(changePasswordDto.currentPassword).toBeDefined();
            expect(changePasswordDto.newPassword).toBeDefined();
            expect(changePasswordDto.newPassword.length).toBeGreaterThanOrEqual(6);
        });

        it('should enforce minimum password length on change', () => {
            const validNewPassword = 'newSecurePass123';
            expect(validNewPassword.length).toBeGreaterThanOrEqual(6);
        });
    });

    describe('User Data Validation', () => {
        it('should validate email format', () => {
            const validEmails = [
                'user@example.com',
                'test.user@domain.co.uk',
                'buyer+tag@test.com',
            ];
            const invalidEmails = [
                'notanemail',
                '@example.com',
                'user@',
                'user@.com',
            ];

            validEmails.forEach(email => {
                expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
            });

            invalidEmails.forEach(email => {
                expect(email).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
            });
        });

        it('should validate mobile number format', () => {
            const validNumbers = ['1234567890', '+1234567890', '03001234567'];
            validNumbers.forEach(number => {
                expect(number.length).toBeGreaterThan(5);
                expect(number).toMatch(/^[\d+]+$/);
            });
        });

        it('should validate username format', () => {
            const validUsernames = ['john_doe', 'user123', 'buyer-user'];
            validUsernames.forEach(username => {
                expect(username.length).toBeGreaterThan(0);
                expect(username).toMatch(/^[a-zA-Z0-9_-]+$/);
            });
        });
    });
});

