import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EndpointPermissionService } from '../services/endpoint-permission.service';
import { CreateEndpointPermissionDto } from '../dto/create-endpoint-permission.dto';
import { UpdateEndpointPermissionDto } from '../dto/update-endpoint-permission.dto';
import { RequirePermission } from '@app/commons/decorators/permission.decorator';

@ApiTags('Endpoint Permissions')
@ApiBearerAuth()
@Controller('endpoint-permissions')
export class EndpointPermissionController {
    constructor(private readonly endpointPermissionService: EndpointPermissionService) {}

    /**
     * Create a new endpoint-permission mapping
     * POST /endpoint-permissions
     */
    @Post()
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Create endpoint-permission mapping' })
    @ApiResponse({ status: 201, description: 'Mapping created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
    async create(@Req() req, @Body() createDto: CreateEndpointPermissionDto) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.create(tenantId, createDto);
    }

    /**
     * Get all endpoint-permission mappings
     * GET /endpoint-permissions
     */
    @Get()
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get all endpoint-permission mappings' })
    @ApiResponse({ status: 200, description: 'List of mappings' })
    async findAll(@Req() req) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.findAll(tenantId);
    }

    /**
     * Get endpoint-permission mapping by ID
     * GET /endpoint-permissions/:id
     */
    @Get(':id')
    @RequirePermission('VIEW_ROLES')
    @ApiOperation({ summary: 'Get endpoint-permission mapping by ID' })
    @ApiResponse({ status: 200, description: 'Mapping found' })
    @ApiResponse({ status: 404, description: 'Mapping not found' })
    async findOne(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.findOne(tenantId, id);
    }

    /**
     * Update endpoint-permission mapping
     * PUT /endpoint-permissions/:id
     */
    @Put(':id')
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Update endpoint-permission mapping' })
    @ApiResponse({ status: 200, description: 'Mapping updated successfully' })
    @ApiResponse({ status: 404, description: 'Mapping not found' })
    async update(
        @Req() req,
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() updateDto: UpdateEndpointPermissionDto,
    ) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.update(tenantId, id, updateDto);
    }

    /**
     * Delete endpoint-permission mapping
     * DELETE /endpoint-permissions/:id
     */
    @Delete(':id')
    @RequirePermission('MANAGE_PERMISSIONS')
    @ApiOperation({ summary: 'Delete endpoint-permission mapping' })
    @ApiResponse({ status: 200, description: 'Mapping deleted successfully' })
    @ApiResponse({ status: 404, description: 'Mapping not found' })
    async remove(@Req() req, @Param('id', new ParseUUIDPipe()) id: string) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.remove(tenantId, id);
    }
}

