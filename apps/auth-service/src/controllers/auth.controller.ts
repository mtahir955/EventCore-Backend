import {AuthService} from '../services/auth.service';
import {LoginDto} from '../dto/login.dto';
import {ChangePasswordDto} from '../dto/change-password.dto';
import {SignupDto} from '../dto/signup.dto';
import {OAuthSignupDto} from '../dto/oauth-signup.dto';
import {Body, Controller, HttpException, HttpStatus, Post, Req, Put} from '@nestjs/common';
import {Public} from "@app/commons/decorators/guard.decorator";
import {ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBody, ApiBearerAuth} from '@nestjs/swagger';

@ApiTags('Authentication')
@ApiHeader({
    name: 'X-Tenant-ID',
    description: 'Tenant ID (optional - defaults to Super Admin Tenant ID: 9923a60e-1049-412c-a67c-386157b63ed8)',
    required: false,
})
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    @Public()
    @Post('login')
    @ApiOperation({ 
        summary: 'User login',
        description: 'Authenticate a user and receive an access token with roles and permissions. Follows OAuth2/OIDC standards.'
    })
    @ApiBody({ type: LoginDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Login successful. Returns OAuth2-compliant token response with user info, roles, and permissions.',
        schema: {
            type: 'object',
            properties: {
                access_token: { type: 'string', description: 'JWT access token (OAuth2 standard)' },
                token_type: { type: 'string', example: 'Bearer', description: 'Token type (OAuth2 standard)' },
                expires_in: { type: 'number', description: 'Token expiration time in seconds (OAuth2 standard)' },
                scope: { type: 'string', description: 'OAuth2 scope - space-separated list of permissions' },
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        email: { type: 'string' },
                        userName: { type: 'string' },
                        fullName: { type: 'string' },
                        firstName: { type: 'string' },
                        middleName: { type: 'string', nullable: true },
                        lastName: { type: 'string' },
                        mobileNumber: { type: 'string' },
                        isActive: { type: 'boolean' },
                    }
                },
                roles: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', format: 'uuid' },
                            name: { type: 'string' },
                            description: { type: 'string', nullable: true },
                        }
                    },
                    description: 'User roles with descriptions'
                },
                permissions: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string' },
                        }
                    },
                    description: 'User permissions (from roles and direct assignments)'
                },
            }
        }
    })
    @ApiResponse({ status: 400, description: 'Bad request - missing email or password' })
    @ApiResponse({ status: 401, description: 'Unauthorized - invalid email or password' })
    @ApiResponse({ status: 403, description: 'Forbidden - tenant is suspended or user account is inactive' })
    @ApiResponse({ status: 410, description: 'Gone - user account has been deleted' })
    @ApiResponse({ status: 503, description: 'Service unavailable - user service is down' })
    async login(@Req() req, @Body() loginDto: LoginDto) {
        const tenantId = req.tenantId;

        try {
            const user = await this.authService.validateUser(tenantId, loginDto);
            return await this.authService.login(user, tenantId);

        } catch (error) {

            // Pass-through if error is HttpException
            if (error instanceof HttpException) {
                throw error;
            }

            // Otherwise return 500
            throw new HttpException(
                'Login failed',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    @Public()
    @Post('signup')
    @ApiOperation({ summary: 'Signup new BUYER user with email/password' })
    @ApiBody({ type: SignupDto })
    @ApiResponse({ status: 201, description: 'User signed up and logged in successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - validation error' })
    @ApiResponse({ status: 409, description: 'User already exists' })
    async signup(@Req() req, @Body() signupDto: SignupDto) {
        const tenantId = req.tenantId;
        try {
            return await this.authService.signup(tenantId, signupDto);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Signup failed', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Public()
    @Post('oauth-signup')
    @ApiOperation({ summary: 'Signup new BUYER user with OAuth (Google/Apple)' })
    @ApiBody({ type: OAuthSignupDto })
    @ApiResponse({ status: 201, description: 'User signed up via OAuth and logged in successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - validation error' })
    @ApiResponse({ status: 409, description: 'User already exists' })
    async oauthSignup(@Req() req, @Body() oauthDto: OAuthSignupDto) {
        const tenantId = req.tenantId;
        try {
            return await this.authService.oauthSignup(tenantId, oauthDto);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('OAuth signup failed', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Put('change-password')
    @ApiBearerAuth()
    @ApiOperation({ 
        summary: 'Change password', 
        description: 'Change user password. Requires current password verification. All previous sessions will be revoked for security.'
    })
    @ApiBody({ type: ChangePasswordDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Password changed successfully. All previous sessions have been revoked.',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Password changed successfully' },
                sessionsRevoked: { type: 'number', description: 'Number of sessions that were revoked' },
            }
        }
    })
    @ApiResponse({ status: 400, description: 'Bad request - password validation failed or new password same as current' })
    @ApiResponse({ status: 401, description: 'Unauthorized - invalid current password' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async changePassword(@Req() req, @Body() changePasswordDto: ChangePasswordDto) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        
        if (!userId) {
            throw new HttpException('User not authenticated', HttpStatus.UNAUTHORIZED);
        }

        try {
            const result = await this.authService.changePassword(
                tenantId,
                userId,
                changePasswordDto.currentPassword,
                changePasswordDto.newPassword,
            );
            return { 
                message: 'Password changed successfully. Please login again with your new password.',
                sessionsRevoked: result.sessionsRevoked,
            };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Password change failed', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Post('logout')
    @ApiBearerAuth()
    @ApiOperation({ 
        summary: 'Logout current session',
        description: 'Invalidate the current access token'
    })
    @ApiResponse({ status: 200, description: 'Logged out successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async logout(@Req() req) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!userId || !token) {
            throw new HttpException('User not authenticated', HttpStatus.UNAUTHORIZED);
        }

        try {
            await this.authService.logout(tenantId, userId, token);
            return { message: 'Logged out successfully' };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Logout failed', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Post('logout-all')
    @ApiBearerAuth()
    @ApiOperation({ 
        summary: 'Logout from all devices',
        description: 'Invalidate all active sessions for the user'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Logged out from all devices',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Logged out from all devices' },
                sessionsRevoked: { type: 'number', description: 'Number of sessions that were revoked' },
            }
        }
    })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async logoutAllDevices(@Req() req) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;

        if (!userId) {
            throw new HttpException('User not authenticated', HttpStatus.UNAUTHORIZED);
        }

        try {
            const result = await this.authService.logoutAllDevices(tenantId, userId);
            return { 
                message: 'Logged out from all devices',
                sessionsRevoked: result.sessionsRevoked,
            };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Logout failed', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}
