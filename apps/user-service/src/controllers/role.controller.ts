import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query,
    Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RoleService } from '../services/role.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { QueryRoleDto } from '../dto/query-role.dto';
import { LinkRolePermissionDto } from '../dto/link-role-permission.dto';
import { RequirePermission } from '@app/commons/decorators/permission.decorator';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RoleController {
    constructor(private readonly roleService: RoleService) {}

    /**
     * Create a new role
     * POST /roles
     */
    @Post()
    @RequirePermission('MANAGE_ROLES')
    @ApiOperation({ summary: 'Create a new role' })
    @ApiResponse({ status: 201, description: 'Role created successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    async create(@Req() req, @Body() createRoleDto: CreateRoleDto) {
        const tenantId = req.tenantId;
        return this.roleService.create(tenantId, createRoleDto);
    }

    /**
     * Get all roles with search and pagination
     * GET /roles?search=admin&page=1&limit=10&sortBy=name&sortOrder=ASC
     */
    @Get()
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get all roles with search and pagination' })
    @ApiResponse({ status: 200, description: 'List of roles' })
    async findAll(@Req() req, @Query() queryDto: QueryRoleDto) {
        const tenantId = req.tenantId;
        return this.roleService.findAll(tenantId, queryDto);
    }

    /**
     * Get a single role by ID
     * GET /roles/:id
     */
    @Get(':id')
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get role by ID' })
    @ApiResponse({ status: 200, description: 'Role found' })
    async findOne(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.roleService.findOne(tenantId, id);
    }

    /**
     * Update a role
     * PUT /roles/:id
     */
    @Put(':id')
    @RequirePermission('MANAGE_ROLES')
    @ApiOperation({ summary: 'Update a role' })
    @ApiResponse({ status: 200, description: 'Role updated successfully' })
    async update(
        @Req() req,
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() updateRoleDto: UpdateRoleDto,
    ) {
        const tenantId = req.tenantId;
        return this.roleService.update(tenantId, id, updateRoleDto);
    }

    /**
     * Delete a role
     * DELETE /roles/:id
     */
    @Delete(':id')
    @RequirePermission('MANAGE_ROLES')
    @ApiOperation({ summary: 'Delete a role' })
    @ApiResponse({ status: 200, description: 'Role deleted successfully' })
    async remove(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.roleService.remove(tenantId, id);
    }

    /**
     * Link a permission to a role
     * POST /roles/:roleId/permissions/:permissionId
     */
    @Post(':roleId/permissions/:permissionId')
    @RequirePermission('MANAGE_ROLES')
    @ApiOperation({ summary: 'Link permission to role' })
    @ApiResponse({ status: 200, description: 'Permission linked successfully' })
    async linkPermission(
        @Req() req,
        @Param('roleId', new ParseUUIDPipe()) roleId: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        const tenantId = req.tenantId;
        return this.roleService.linkPermission(tenantId, { roleId, permissionId });
    }

    /**
     * Unlink a permission from a role
     * DELETE /roles/:roleId/permissions/:permissionId
     */
    @Delete(':roleId/permissions/:permissionId')
    @RequirePermission('MANAGE_ROLES')
    @ApiOperation({ summary: 'Unlink permission from role' })
    @ApiResponse({ status: 200, description: 'Permission unlinked successfully' })
    async unlinkPermission(
        @Req() req,
        @Param('roleId', new ParseUUIDPipe()) roleId: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        const tenantId = req.tenantId;
        return this.roleService.unlinkPermission(tenantId, { roleId, permissionId });
    }
}

