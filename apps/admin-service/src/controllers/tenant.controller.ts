import {Body, Controller, Delete, Get, Param, Post, Put} from '@nestjs/common';
import {ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth} from '@nestjs/swagger';
import {TenantService} from '../services/tenant.service';
import {CreateTenantDto} from '../dto/create-tenant.dto';
import {UpdateTenantDto} from '../dto/update-tenant.dto';

@ApiTags('Tenants')
@ApiHeader({
    name: 'X-Tenant-ID',
    description: 'Tenant ID (optional - defaults to Super Admin Tenant ID: 9923a60e-1049-412c-a67c-386157b63ed8)',
    required: false,
})
@Controller('tenants')
export class TenantController {
    constructor(private readonly tenantService: TenantService) {
    }

    @Post()
    @ApiOperation({ summary: 'Create a new tenant' })
    @ApiResponse({ status: 201, description: 'Tenant created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiBearerAuth()
    create(@Body() createTenantDto: CreateTenantDto) {
        return this.tenantService.create(createTenantDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all tenants' })
    @ApiResponse({ status: 200, description: 'List of tenants' })
    @ApiBearerAuth()
    findAll() {
        return this.tenantService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get tenant by ID' })
    @ApiResponse({ status: 200, description: 'Tenant found' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiBearerAuth()
    findOne(@Param('id') id: string) {
        return this.tenantService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update tenant' })
    @ApiResponse({ status: 200, description: 'Tenant updated successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiBearerAuth()
    update(@Param('id') id: string, @Body() updateTenantDto: UpdateTenantDto) {
        return this.tenantService.update(id, updateTenantDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete tenant' })
    @ApiResponse({ status: 200, description: 'Tenant deleted successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiBearerAuth()
    remove(@Param('id') id: string) {
        return this.tenantService.remove(id);
    }

    @Post(':id/suspend')
    @ApiOperation({ summary: 'Suspend a tenant (set status to INACTIVE)' })
    @ApiResponse({ status: 200, description: 'Tenant suspended successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiResponse({ status: 400, description: 'Tenant is already suspended' })
    @ApiBearerAuth()
    suspend(@Param('id') id: string) {
        return this.tenantService.suspend(id);
    }

    @Post(':id/activate')
    @ApiOperation({ summary: 'Activate a tenant (set status to ACTIVE)' })
    @ApiResponse({ status: 200, description: 'Tenant activated successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiResponse({ status: 400, description: 'Tenant is already active' })
    @ApiBearerAuth()
    activate(@Param('id') id: string) {
        return this.tenantService.activate(id);
    }
}
