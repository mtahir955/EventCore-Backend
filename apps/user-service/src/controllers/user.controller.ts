import {Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Req, BadRequestException} from '@nestjs/common';
import {ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody} from '@nestjs/swagger';
import {UserService} from '../services/user.service';
import {CreateUserDto} from '../dto/create-user.dto';
import {CreateStaffUserDto} from '../dto/create-staff-user.dto';
import {UpdateUserDto} from '../dto/update-user.dto';
import {UpdateThemeDto} from '../dto/update-theme.dto';
import {Public} from "@app/commons/decorators/guard.decorator";
import {SignupDto} from '../dto/signup.dto';
import {OAuthSignupDto} from '../dto/oauth-signup.dto';
import {RequirePermission} from '@app/commons/decorators/permission.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {
    }

    // List all users for a tenant
    @Get()
    @RequirePermission('VIEW_USERS')
    @ApiOperation({ summary: 'Get all users' })
    @ApiResponse({ status: 200, description: 'List of users' })
    async findAll(@Req() req) {
        const tenantId = req.tenantId;
        return this.userService.findAll(tenantId);
    }

    // Get a single user by ID for a tenant
    @Get(':id')
    @RequirePermission('VIEW_USERS')
    @ApiOperation({ summary: 'Get user by ID' })
    @ApiResponse({ status: 200, description: 'User found' })
    async findOne(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.userService.findOne(tenantId, id);
    }

    @Public()
    @Get('email/:email') 
    async findOneByEmail(@Req() req, @Param('email') email: string) {
        const tenantId = req.tenantId;
        if (!tenantId) {
            throw new BadRequestException('Tenant ID is required in X-Tenant-ID header');
        }
        if (!email) {
            throw new BadRequestException('Email parameter is required');
        }
        return this.userService.findOneByEmail(tenantId, email);
    }

    // Create a new user for a tenant
    @Post()
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Create a new user' })
    @ApiResponse({ status: 201, description: 'User created successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    async create(@Req() req, @Body() dto: CreateUserDto,) {
        const tenantId = req.tenantId;
        return this.userService.create(tenantId, dto, false);
    }

    // Create a new staff user (automatically assigns STAFF role)
    @Post('staff')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Create a new staff user with STAFF role' })
    @ApiResponse({ status: 201, description: 'Staff user created successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    async createStaff(@Req() req, @Body() dto: CreateStaffUserDto,) {
        const tenantId = req.tenantId;
        return this.userService.create(tenantId, dto, true);
    }

    // Update an existing user for a tenant
    @Put(':id')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Update a user' })
    @ApiResponse({ status: 200, description: 'User updated successfully' })
    async update(@Req() req, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUserDto,) {
        const tenantId = req.tenantId;
        return this.userService.update(tenantId, id, dto);
    }

    // Delete a user for a tenant
    @Delete(':id')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Delete a user' })
    @ApiResponse({ status: 200, description: 'User deleted successfully' })
    async remove(@Req() req, @Param('id', new ParseUUIDPipe()) id: string,) {
        const tenantId = req.tenantId;
        return this.userService.remove(tenantId, id);
    }

    /**
     * Link a role to a user
     * POST /users/:userId/roles/:roleId
     */
    @Post(':userId/roles/:roleId')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Link role to user' })
    @ApiResponse({ status: 200, description: 'Role linked successfully' })
    async linkRole(
        @Req() req,
        @Param('userId', new ParseUUIDPipe()) userId: string,
        @Param('roleId', new ParseUUIDPipe()) roleId: string,
    ) {
        const tenantId = req.tenantId;
        return this.userService.linkRole(tenantId, userId, roleId);
    }

    /**
     * Unlink a role from a user
     * DELETE /users/:userId/roles/:roleId
     */
    @Delete(':userId/roles/:roleId')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Unlink role from user' })
    @ApiResponse({ status: 200, description: 'Role unlinked successfully' })
    async unlinkRole(
        @Req() req,
        @Param('userId', new ParseUUIDPipe()) userId: string,
        @Param('roleId', new ParseUUIDPipe()) roleId: string,
    ) {
        const tenantId = req.tenantId;
        return this.userService.unlinkRole(tenantId, userId, roleId);
    }

    /**
     * Link a permission to a user
     * POST /users/:userId/permissions/:permissionId
     */
    @Post(':userId/permissions/:permissionId')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Link permission to user' })
    @ApiResponse({ status: 200, description: 'Permission linked successfully' })
    async linkPermission(
        @Req() req,
        @Param('userId', new ParseUUIDPipe()) userId: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        const tenantId = req.tenantId;
        return this.userService.linkPermission(tenantId, userId, permissionId);
    }

    /**
     * Unlink a permission from a user
     * DELETE /users/:userId/permissions/:permissionId
     */
    @Delete(':userId/permissions/:permissionId')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ summary: 'Unlink permission from user' })
    @ApiResponse({ status: 200, description: 'Permission unlinked successfully' })
    async unlinkPermission(
        @Req() req,
        @Param('userId', new ParseUUIDPipe()) userId: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        const tenantId = req.tenantId;
        return this.userService.unlinkPermission(tenantId, userId, permissionId);
    }

    @Public()
    @Post('signup')
    @ApiOperation({ summary: 'Signup new BUYER user with email/password' })
    @ApiResponse({ status: 201, description: 'User signed up successfully' })
    @ApiResponse({ status: 409, description: 'User already exists' })
    async signup(@Req() req, @Body() signupDto: SignupDto) {
        const tenantId = req.tenantId;
        return this.userService.signup(tenantId, signupDto);
    }

    @Public()
    @Post('oauth-signup')
    @ApiOperation({ summary: 'Signup new BUYER user with OAuth (Google/Apple)' })
    @ApiResponse({ status: 201, description: 'User signed up via OAuth successfully' })
    @ApiResponse({ status: 409, description: 'User already exists' })
    async oauthSignup(@Req() req, @Body() oauthDto: OAuthSignupDto) {
        const tenantId = req.tenantId;
        return this.userService.oauthSignup(tenantId, oauthDto);
    }

    /**
     * Update current user theme preference
     * PUT /users/me/theme
     */
    @Put('me/theme')
    @ApiOperation({ 
        summary: 'Update current user theme preference',
        description: 'Update the theme preference for the currently authenticated user. Theme can be "light" or "dark".'
    })
    @ApiBody({ type: UpdateThemeDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Theme updated successfully',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string' },
                theme: { type: 'string', example: 'light' },
                message: { type: 'string', example: 'Theme updated successfully' },
            }
        }
    })
    @ApiResponse({ status: 400, description: 'Bad request - invalid theme value' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async updateMyTheme(@Req() req, @Body() updateThemeDto: UpdateThemeDto) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        
        if (!userId) {
            throw new BadRequestException('User not authenticated');
        }

        return this.userService.updateTheme(tenantId, userId, updateThemeDto);
    }

    /**
     * Update user theme preference by user ID (admin only)
     * PUT /users/:id/theme
     */
    @Put(':id/theme')
    @RequirePermission('MANAGE_USERS')
    @ApiOperation({ 
        summary: 'Update user theme preference by ID',
        description: 'Update the theme preference for a specific user. Requires MANAGE_USERS permission.'
    })
    @ApiBody({ type: UpdateThemeDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Theme updated successfully',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string' },
                theme: { type: 'string', example: 'light' },
                message: { type: 'string', example: 'Theme updated successfully' },
            }
        }
    })
    @ApiResponse({ status: 400, description: 'Bad request - invalid theme value' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async updateUserTheme(
        @Req() req,
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() updateThemeDto: UpdateThemeDto,
    ) {
        const tenantId = req.tenantId;
        return this.userService.updateTheme(tenantId, id, updateThemeDto);
    }
}
