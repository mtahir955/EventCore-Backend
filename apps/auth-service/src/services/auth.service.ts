import {HttpException, HttpStatus, Inject, Injectable} from '@nestjs/common';
import {HttpService} from '@nestjs/axios';
import {firstValueFrom} from 'rxjs';
import {LoginDto} from '../dto/login.dto';
import {JwtService} from '@nestjs/jwt';
import {AuthToken} from '../entities/auth.token';
import {DataSource} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(@Inject('TENANT_CONNECTION_FACTORY') private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>, private readonly configService: ConfigService, private readonly httpService: HttpService, private readonly jwtService: JwtService,) {
    }

    async validateUser(tenantId: string, loginDto: LoginDto) {
        const {email, password} = loginDto;
        
        if (!email || !password) {
            throw new HttpException(
                'Email and password are required',
                HttpStatus.BAD_REQUEST,
            );
        }

        try {
            // 🔹 Call user-service
            const response = await firstValueFrom(
                this.httpService.get(`http://localhost:8083/users/email/${encodeURIComponent(email)}`, {
                    headers: {
                        'X-Tenant-ID': tenantId, // ✅ send tenant in header
                    },
                }),
            );

            const user = response.data;
            if (!user) {
                throw new HttpException(
                    'Invalid email or password',
                    HttpStatus.UNAUTHORIZED,
                );
            }

            // 🔹 Use bcrypt to verify password
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new HttpException(
                    'Invalid email or password',
                    HttpStatus.UNAUTHORIZED,
                );
            }

            return user;
        } catch (error) {
            if (error instanceof HttpException) {
                // Keep original error (401, 404, etc.)
                throw error;
            }

            // Handle HTTP errors from user service
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'User service error';
                
                if (status === HttpStatus.NOT_FOUND) {
                    throw new HttpException(
                        'Invalid email or password',
                        HttpStatus.UNAUTHORIZED,
                    );
                }
                
                throw new HttpException(
                    message,
                    status,
                );
            }

            // Handle connection errors
            if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
                throw new HttpException(
                    'User service is currently unavailable. Please try again later.',
                    HttpStatus.SERVICE_UNAVAILABLE,
                );
            }

            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }

            throw new HttpException(
                `Authentication failed: ${error.message || 'Unknown error'}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    async login(user: any, tenantId: string) {
        try {
            // Get tenant-specific connection
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(AuthToken);

            // Fetch user roles and permissions from user database
            const userRolesAndPermissions = await this.getUserRolesAndPermissions(tenantId, user.id);

            // Create JWT payload following OAuth2/OIDC standards
            const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '1h';
            const now = Math.floor(Date.now() / 1000);
            const expiresInSeconds = this.parseExpiresIn(expiresIn);
            
            const payload = {
                // Standard OAuth2 claims
                sub: user.id, // Subject (user identifier)
                iss: 'event-core', // Issuer
                aud: tenantId, // Audience (tenant ID)
                // Don't set exp here - let jwtService.sign() handle it with expiresIn option
                iat: now, // Issued at
                // Custom claims
                userId: user.id,
                tenantId: tenantId,
                email: user.email,
                // Include roles and permissions in token (for authorization)
                roles: userRolesAndPermissions.roles.map((r: any) => r.name),
                permissions: userRolesAndPermissions.permissions.map((p: any) => p.name), // Permission names for scope
                scope: userRolesAndPermissions.permissions.map((p: any) => p.name).join(' '), // OAuth2 scope format
            };

            // Sign token with expiresIn option (don't set exp in payload to avoid conflict)
            const accessToken = this.jwtService.sign(payload, {expiresIn});
            
            // Calculate expiration time for database storage
            const expiresAt = new Date();
            expiresAt.setSeconds(expiresAt.getSeconds() + expiresInSeconds);

            // Store token in database
            const tokenRecord = authTokenRepo.create({
                userId: user.id,
                token: accessToken,
                isActive: true,
                isExpired: false,
                isRevoked: false,
                expiresAt,
            });

            await authTokenRepo.save(tokenRecord);

            // Remove sensitive data before returning
            const {password, ...safeUser} = user;
            
            // Return response following OAuth2 token response format + user info
            return {
                // OAuth2 standard token response
                access_token: accessToken,
                token_type: 'Bearer',
                expires_in: expiresInSeconds,
                scope: userRolesAndPermissions.permissions.join(' '),
                // User information
                user: {
                    id: safeUser.id,
                    email: safeUser.email,
                    userName: safeUser.userName,
                    fullName: safeUser.fullName,
                    firstName: safeUser.firstName,
                    middleName: safeUser.middleName,
                    lastName: safeUser.lastName,
                    mobileNumber: safeUser.mobileNumber,
                    isActive: safeUser.isActive,
                    isFirstLogin: safeUser.isFirstLogin || false, // Flag for password change requirement
                },
                // Roles and permissions (following best practices)
                roles: userRolesAndPermissions.roles.map((r: any) => ({
                    id: r.id,
                    name: r.name,
                    description: r.description,
                })),
                permissions: userRolesAndPermissions.permissions.map((p: any) => ({
                    id: p.id,
                    name: p.name,
                })),
            };
        } catch (error) {
            throw new HttpException(
                `Failed to generate authentication token: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get user roles and permissions from tenant database
     * Following best practices: fetch from database, not from token
     */
    private async getUserRolesAndPermissions(tenantId: string, userId: string) {
        try {
            const userConn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get<string>('DB_SCHEMA_USER') || 'user';
            
            // Get user roles with permissions
            const roles = await userConn.query(`
                SELECT DISTINCT r.id, r.name, r.description
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."roles" r ON r.id = ur.role_id
                WHERE ur.user_id = $1
                ORDER BY r.name
            `, [userId]);

            // Get all permissions (from roles + direct) with IDs
            // Filter out null/empty names to prevent errors
            const allPermissions = await userConn.query(`
                -- Permissions from roles
                SELECT DISTINCT p.id, p.name
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."role_permissions" rp ON rp.role_id = ur.role_id
                JOIN "${userSchema}"."permissions" p ON p.id = rp.permission_id
                WHERE ur.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                UNION
                
                -- Direct user permissions
                SELECT DISTINCT p.id, p.name
                FROM "${userSchema}"."user_permissions" up
                JOIN "${userSchema}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                ORDER BY name
            `, [userId]);

            return {
                roles: roles || [],
                permissions: allPermissions || [],
            };
        } catch (error) {
            // Return empty arrays on error (shouldn't happen, but fail gracefully)
            return {
                roles: [],
                permissions: [],
            };
        }
    }

    /**
     * Parse expires_in string to seconds
     * Supports: '1h', '30m', '3600s', '7d'
     */
    private parseExpiresIn(expiresIn: string): number {
        const match = expiresIn.match(/^(\d+)([smhd])$/);
        if (!match) {
            return 3600; // Default to 1 hour
        }

        const value = parseInt(match[1]);
        const unit = match[2];

        switch (unit) {
            case 's':
                return value;
            case 'm':
                return value * 60;
            case 'h':
                return value * 3600;
            case 'd':
                return value * 86400;
            default:
                return 3600;
        }
    }

    /**
     * Change password for first-time login or regular password change
     * Also revokes all previous sessions for security
     */
    async changePassword(tenantId: string, userId: string, currentPassword: string, newPassword: string): Promise<{ sessionsRevoked: number }> {
        try {
            // Get user from user database
            const userConn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get<string>('DB_SCHEMA_USER') || 'user';
            const user = await userConn.query(
                `SELECT id, password, is_first_login FROM "${userSchema}"."users" WHERE id = $1`,
                [userId]
            );

            if (!user || user.length === 0) {
                throw new HttpException('User not found', HttpStatus.NOT_FOUND);
            }

            const userData = user[0];

            // Verify current password (skip if first login)
            if (!userData.is_first_login) {
                const isPasswordValid = await bcrypt.compare(currentPassword, userData.password);
                if (!isPasswordValid) {
                    throw new HttpException('Current password is incorrect', HttpStatus.UNAUTHORIZED);
                }
            }

            // Check if new password is same as current password
            const isSamePassword = await bcrypt.compare(newPassword, userData.password);
            if (isSamePassword) {
                throw new HttpException('New password cannot be the same as current password', HttpStatus.BAD_REQUEST);
            }

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            // Update password and reset first login flag
            await userConn.query(
                `UPDATE "${userSchema}"."users" 
                 SET password = $1, 
                     is_first_login = false, 
                     password_changed_at = CURRENT_TIMESTAMP 
                 WHERE id = $2`,
                [hashedPassword, userId]
            );

            // Revoke all previous sessions (tokens) for this user
            const sessionsRevoked = await this.revokeAllUserSessions(tenantId, userId);

            return { sessionsRevoked };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to change password: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Revoke all active sessions/tokens for a user
     * Called after password change for security
     */
    async revokeAllUserSessions(tenantId: string, userId: string): Promise<number> {
        try {
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(AuthToken);

            // Find all active tokens for this user
            const result = await authTokenRepo.update(
                {
                    userId: userId,
                    isActive: true,
                    isRevoked: false,
                },
                {
                    isActive: false,
                    isRevoked: true,
                    revokedAt: new Date(),
                }
            );

            return result.affected || 0;
        } catch (error) {
            // Log error but don't fail the password change
            console.error(`Failed to revoke sessions for user ${userId}: ${error.message}`);
            return 0;
        }
    }

    /**
     * Logout user - revoke current session token
     */
    async logout(tenantId: string, userId: string, token: string): Promise<void> {
        try {
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(AuthToken);

            await authTokenRepo.update(
                {
                    userId: userId,
                    token: token,
                },
                {
                    isActive: false,
                    isRevoked: true,
                    revokedAt: new Date(),
                }
            );
        } catch (error) {
            throw new HttpException(
                `Failed to logout: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Logout from all devices - revoke all sessions
     */
    async logoutAllDevices(tenantId: string, userId: string): Promise<{ sessionsRevoked: number }> {
        const sessionsRevoked = await this.revokeAllUserSessions(tenantId, userId);
        return { sessionsRevoked };
    }

    /**
     * Signup new BUYER user with email/password
     */
    async signup(tenantId: string, signupDto: any): Promise<any> {
        try {
            // Call user service to create BUYER user
            const response = await firstValueFrom(
                this.httpService.post(`http://localhost:8083/users/signup`, signupDto, {
                    headers: {
                        'X-Tenant-ID': tenantId,
                    },
                }),
            );

            const user = response.data;
            
            // Auto-login after signup
            return await this.login(user, tenantId);
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'Signup failed';
                throw new HttpException(message, status);
            }
            throw new HttpException(
                `Signup failed: ${error.message || 'Unknown error'}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * OAuth signup (Google/Apple) for BUYER role
     */
    async oauthSignup(tenantId: string, oauthDto: any): Promise<any> {
        try {
            // Call user service to create BUYER user with OAuth
            const response = await firstValueFrom(
                this.httpService.post(`http://localhost:8083/users/oauth-signup`, oauthDto, {
                    headers: {
                        'X-Tenant-ID': tenantId,
                    },
                }),
            );

            const user = response.data;
            
            // Auto-login after OAuth signup
            return await this.login(user, tenantId);
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'OAuth signup failed';
                throw new HttpException(message, status);
            }
            throw new HttpException(
                `OAuth signup failed: ${error.message || 'Unknown error'}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}
