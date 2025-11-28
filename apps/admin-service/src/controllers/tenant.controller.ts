import {Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards, UseInterceptors, UploadedFiles, Req} from '@nestjs/common';
import {ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth, ApiQuery, ApiConsumes, ApiBody} from '@nestjs/swagger';
import {FileFieldsInterceptor} from '@nestjs/platform-express';
import {TenantService} from '../services/tenant.service';
import {CreateTenantDto} from '../dto/create-tenant.dto';
import {UpdateTenantDto} from '../dto/update-tenant.dto';
import {QueryTenantDto} from '../dto/query-tenant.dto';
import {SuperAdminGuard} from '../guard/super-admin.guard';
import {JwtAuthGuard} from '@app/commons/guard/jwt.auth.guard';
import {ParseFormDataInterceptor} from '../interceptors/parse-form-data.interceptor';

@ApiTags('Tenants')
@ApiHeader({
    name: 'X-Tenant-ID',
    description: 'Tenant ID (optional - defaults to Super Admin Tenant ID: 9923a60e-1049-412c-a67c-386157b63ed8)',
    required: false,
})
/**
 * 🔒 SECURITY: All tenant CRUD endpoints are protected by:
 * 1. JwtAuthGuard - Requires valid JWT token
 * 2. SuperAdminGuard - Requires SUPER_ADMIN role or ALL permission
 * 
 * Only users with SUPER_ADMIN role can access these endpoints.
 */
@UseGuards(JwtAuthGuard, SuperAdminGuard)
@Controller('tenants')
export class TenantController {
    constructor(private readonly tenantService: TenantService) {
    }

    @Post()
    @UseInterceptors(
        FileFieldsInterceptor([
            { name: 'logo', maxCount: 1 },
            { name: 'banner', maxCount: 1 },
            { name: 'favicon', maxCount: 1 },
        ]),
        ParseFormDataInterceptor // Parse JSON strings in form data after files are extracted
    )
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Create a new tenant. Files (logo, banner, favicon) are optional if logoUrl/bannerUrl are provided. Admin user fields are optional and can be created via other APIs.' })
    @ApiResponse({ status: 201, description: 'Tenant created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiBearerAuth()
    create(
        @Body() createTenantDto: CreateTenantDto,
        @UploadedFiles() files?: { logo?: any[], banner?: any[], favicon?: any[] },
    ) {
        return this.tenantService.create(createTenantDto, files);
    }

    @Get()
    @ApiOperation({ summary: 'Get all tenants with pagination, search, and filtering' })
    @ApiResponse({ status: 200, description: 'Paginated list of tenants' })
    @ApiQuery({ name: 'search', required: false, description: 'Search in name, email, or subdomain' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10, max: 100)' })
    @ApiQuery({ name: 'sortBy', required: false, description: 'Sort field: name, subDomain, status, createdAt, updatedAt (default: name)' })
    @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'], description: 'Sort order (default: ASC)' })
    @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'TRIAL'], description: 'Filter by status' })
    @ApiQuery({ name: 'industry', required: false, description: 'Filter by industry' })
    @ApiBearerAuth()
    findAll(@Query() queryDto: QueryTenantDto) {
        return this.tenantService.findAll(queryDto);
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
    @ApiOperation({ summary: 'Suspend a tenant (set status to SUSPENDED)' })
    @ApiResponse({ status: 200, description: 'Tenant suspended successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiResponse({ status: 400, description: 'Tenant is already suspended' })
    @ApiBearerAuth()
    suspend(@Param('id') id: string) {
        return this.tenantService.suspend(id);
    }

    @Post(':id/inactivate')
    @ApiOperation({ summary: 'Inactivate a tenant (set status to INACTIVE)' })
    @ApiResponse({ status: 200, description: 'Tenant inactivated successfully' })
    @ApiResponse({ status: 404, description: 'Tenant not found' })
    @ApiResponse({ status: 400, description: 'Tenant is already inactive' })
    @ApiBearerAuth()
    inactivate(@Param('id') id: string) {
        return this.tenantService.inactivate(id);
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
