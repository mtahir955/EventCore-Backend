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
import { PermissionService } from '../services/permission.service';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { UpdatePermissionDto } from '../dto/update-permission.dto';
import { QueryPermissionDto } from '../dto/query-permission.dto';
import { RequirePermission } from '@app/commons/decorators/permission.decorator';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionController {
    constructor(private readonly permissionService: PermissionService) {}

    /**
     * Create a new permission
     * POST /permissions
     */
    @Post()
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Create a new permission' })
    @ApiResponse({ status: 201, description: 'Permission created successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    async create(@Req() req, @Body() createPermissionDto: CreatePermissionDto) {
        const tenantId = req.tenantId;
        return this.permissionService.create(tenantId, createPermissionDto);
    }

    /**
     * Get all permissions with search and pagination
     * GET /permissions?search=create&page=1&limit=10&sortBy=name&sortOrder=ASC
     */
    @Get()
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get all permissions with search and pagination' })
    @ApiResponse({ status: 200, description: 'List of permissions' })
    async findAll(@Req() req, @Query() queryDto: QueryPermissionDto) {
        const tenantId = req.tenantId;
        return this.permissionService.findAll(tenantId, queryDto);
    }

    /**
     * Get a single permission by ID
     * GET /permissions/:id
     */
    @Get(':id')
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get permission by ID' })
    @ApiResponse({ status: 200, description: 'Permission found' })
    async findOne(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.permissionService.findOne(tenantId, id);
    }

    /**
     * Update a permission
     * PUT /permissions/:id
     */
    @Put(':id')
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Update a permission' })
    @ApiResponse({ status: 200, description: 'Permission updated successfully' })
    async update(
        @Req() req,
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() updatePermissionDto: UpdatePermissionDto,
    ) {
        const tenantId = req.tenantId;
        return this.permissionService.update(tenantId, id, updatePermissionDto);
    }

    /**
     * Delete a permission
     * DELETE /permissions/:id
     */
    @Delete(':id')
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Delete a permission' })
    @ApiResponse({ status: 200, description: 'Permission deleted successfully' })
    async remove(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.permissionService.remove(tenantId, id);
    }
}

