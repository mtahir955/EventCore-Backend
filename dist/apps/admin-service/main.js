/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./apps/admin-service/src/app.module.ts":
/*!**********************************************!*\
  !*** ./apps/admin-service/src/app.module.ts ***!
  \**********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AppModule_1;
var _a, _b, _c, _d, _e, _f;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AppModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const tenant_entity_1 = __webpack_require__(/*! ./entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
const tenant_service_module_1 = __webpack_require__(/*! ./tenant-service.module */ "./apps/admin-service/src/tenant-service.module.ts");
const rbac_service_1 = __webpack_require__(/*! ./services/rbac.service */ "./apps/admin-service/src/services/rbac.service.ts");
const super_admin_service_1 = __webpack_require__(/*! ./services/super-admin.service */ "./apps/admin-service/src/services/super-admin.service.ts");
const tenant_init_service_1 = __webpack_require__(/*! ./services/tenant-init.service */ "./apps/admin-service/src/services/tenant-init.service.ts");
const tenant_connection_service_1 = __webpack_require__(/*! ./services/tenant-connection.service */ "./apps/admin-service/src/services/tenant-connection.service.ts");
const jwt_auth_guard_1 = __webpack_require__(/*! @app/commons/guard/jwt.auth.guard */ "./libs/commons/src/guard/jwt.auth.guard.ts");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const transform_response_interceptor_1 = __webpack_require__(/*! ./interceptors/transform-response.interceptor */ "./apps/admin-service/src/interceptors/transform-response.interceptor.ts");
let AppModule = AppModule_1 = class AppModule {
    dataSource;
    configService;
    rbacService;
    superAdminService;
    tenantInitService;
    tenantConnectionService;
    logger = new common_1.Logger(AppModule_1.name);
    constructor(dataSource, configService, rbacService, superAdminService, tenantInitService, tenantConnectionService) {
        this.dataSource = dataSource;
        this.configService = configService;
        this.rbacService = rbacService;
        this.superAdminService = superAdminService;
        this.tenantInitService = tenantInitService;
        this.tenantConnectionService = tenantConnectionService;
    }
    async onApplicationBootstrap() {
        try {
            if (!this.dataSource.isInitialized) {
                this.logger.error('❌ Admin DB not initialized');
                throw new Error('Database connection failed');
            }
            this.logger.log(`✅ Admin DB connected successfully to "${this.dataSource.options.database}"`);
            await this.rbacService.ensureRBAC();
            await this.tenantInitService.ensureDefaultTenant();
            await this.superAdminService.ensureDefaultSuperAdmin();
            this.logger.log('✅ Application bootstrap completed successfully');
        }
        catch (error) {
            this.logger.error(`❌ Application bootstrap failed: ${error.message}`, error.stack);
            throw error;
        }
    }
    async onApplicationShutdown(signal) {
        this.logger.log(`🔄 Application shutting down${signal ? ` (signal: ${signal})` : ''}...`);
        try {
            if (this.tenantConnectionService) {
                await this.tenantConnectionService.closeAllConnections();
            }
        }
        catch (error) {
            this.logger.error(`❌ Error closing tenant connections: ${error.message}`);
        }
        try {
            if (this.dataSource && this.dataSource.isInitialized) {
                await this.dataSource.destroy();
                this.logger.log('✅ Main database connection closed');
            }
        }
        catch (error) {
            this.logger.error(`❌ Error closing main database connection: ${error.message}`);
        }
        this.logger.log('✅ Application shutdown completed');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = AppModule_1 = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    secret: config.get('JWT_SECRET') || 'your-secret-key',
                    signOptions: { expiresIn: (config.get('JWT_EXPIRES_IN') || '1h') },
                }),
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule], inject: [config_1.ConfigService], useFactory: async (config) => {
                    const dbType = config.get('DB_TYPE');
                    const dbHost = config.get('DB_HOST');
                    const dbPort = parseInt(config.get('DB_PORT'), 10);
                    const dbUser = config.get('DB_USERNAME');
                    const dbPass = config.get('DB_PASSWORD');
                    const dbName = config.get('DB_NAME');
                    const schema = config.get('DB_SCHEMA_ADMIN');
                    const schemaAuth = config.get('DB_SCHEMA_AUTH');
                    const schemaUser = config.get('DB_SCHEMA_USER');
                    try {
                        const rootConnection = new typeorm_2.DataSource({
                            type: dbType, host: dbHost, port: dbPort, username: dbUser, password: dbPass, database: 'postgres',
                        });
                        await rootConnection.initialize();
                        const result = await rootConnection.query(`
                    SELECT 1
                    FROM pg_database
                    WHERE datname = $1;
                `, [dbName]);
                        if (result.length === 0) {
                            console.log(`📌 Database "${dbName}" does not exist. Creating...`);
                            await rootConnection.query(`CREATE DATABASE "${dbName}";`);
                            console.log(`✅ Database "${dbName}" created successfully.`);
                        }
                        else {
                            console.log(`✔ Database "${dbName}" already exists.`);
                        }
                        await rootConnection.destroy();
                        const tempDataSource = new typeorm_2.DataSource({
                            type: dbType, host: dbHost, port: dbPort, username: dbUser, password: dbPass, database: dbName,
                        });
                        await tempDataSource.initialize();
                        await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
                        await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAuth}`);
                        await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaUser}"`);
                        await tempDataSource.destroy();
                        return {
                            type: dbType,
                            host: dbHost,
                            port: dbPort,
                            username: dbUser,
                            password: dbPass,
                            database: dbName,
                            schema,
                            entities: [tenant_entity_1.Tenant],
                            synchronize: true,
                        };
                    }
                    catch (error) {
                        throw new Error(`Failed to initialize database: ${error.message}`);
                    }
                },
            }), tenant_service_module_1.TenantServiceModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: transform_response_interceptor_1.TransformResponseInterceptor,
            },
        ],
    }),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof rbac_service_1.RbacService !== "undefined" && rbac_service_1.RbacService) === "function" ? _c : Object, typeof (_d = typeof super_admin_service_1.SuperAdminService !== "undefined" && super_admin_service_1.SuperAdminService) === "function" ? _d : Object, typeof (_e = typeof tenant_init_service_1.TenantInitService !== "undefined" && tenant_init_service_1.TenantInitService) === "function" ? _e : Object, typeof (_f = typeof tenant_connection_service_1.TenantConnectionService !== "undefined" && tenant_connection_service_1.TenantConnectionService) === "function" ? _f : Object])
], AppModule);


/***/ }),

/***/ "./apps/admin-service/src/controllers/tenant.controller.ts":
/*!*****************************************************************!*\
  !*** ./apps/admin-service/src/controllers/tenant.controller.ts ***!
  \*****************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const platform_express_1 = __webpack_require__(/*! @nestjs/platform-express */ "@nestjs/platform-express");
const tenant_service_1 = __webpack_require__(/*! ../services/tenant.service */ "./apps/admin-service/src/services/tenant.service.ts");
const create_tenant_dto_1 = __webpack_require__(/*! ../dto/create-tenant.dto */ "./apps/admin-service/src/dto/create-tenant.dto.ts");
const update_tenant_dto_1 = __webpack_require__(/*! ../dto/update-tenant.dto */ "./apps/admin-service/src/dto/update-tenant.dto.ts");
const query_tenant_dto_1 = __webpack_require__(/*! ../dto/query-tenant.dto */ "./apps/admin-service/src/dto/query-tenant.dto.ts");
const super_admin_guard_1 = __webpack_require__(/*! ../guard/super-admin.guard */ "./apps/admin-service/src/guard/super-admin.guard.ts");
const jwt_auth_guard_1 = __webpack_require__(/*! @app/commons/guard/jwt.auth.guard */ "./libs/commons/src/guard/jwt.auth.guard.ts");
const parse_form_data_interceptor_1 = __webpack_require__(/*! ../interceptors/parse-form-data.interceptor */ "./apps/admin-service/src/interceptors/parse-form-data.interceptor.ts");
let TenantController = class TenantController {
    tenantService;
    constructor(tenantService) {
        this.tenantService = tenantService;
    }
    create(createTenantDto, files) {
        return this.tenantService.create(createTenantDto, files);
    }
    findAll(queryDto) {
        return this.tenantService.findAll(queryDto);
    }
    findOne(id) {
        return this.tenantService.findOne(id);
    }
    update(id, updateTenantDto) {
        return this.tenantService.update(id, updateTenantDto);
    }
    remove(id) {
        return this.tenantService.remove(id);
    }
    suspend(id) {
        return this.tenantService.suspend(id);
    }
    inactivate(id) {
        return this.tenantService.inactivate(id);
    }
    activate(id) {
        return this.tenantService.activate(id);
    }
};
exports.TenantController = TenantController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'logo', maxCount: 1 },
        { name: 'banner', maxCount: 1 },
        { name: 'favicon', maxCount: 1 },
    ]), parse_form_data_interceptor_1.ParseFormDataInterceptor),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new tenant. Files (logo, banner, favicon) are optional if logoUrl/bannerUrl are provided. Admin user fields are optional and can be created via other APIs.' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Tenant created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_b = typeof create_tenant_dto_1.CreateTenantDto !== "undefined" && create_tenant_dto_1.CreateTenantDto) === "function" ? _b : Object, Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all tenants with pagination, search, and filtering' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated list of tenants' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, description: 'Search in name, email, or subdomain' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10, max: 100)' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort field: name, subDomain, status, createdAt, updatedAt (default: name)' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'], description: 'Sort order (default: ASC)' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'TRIAL'], description: 'Filter by status' }),
    (0, swagger_1.ApiQuery)({ name: 'industry', required: false, description: 'Filter by industry' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_c = typeof query_tenant_dto_1.QueryTenantDto !== "undefined" && query_tenant_dto_1.QueryTenantDto) === "function" ? _c : Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get tenant by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant found' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update tenant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, typeof (_d = typeof update_tenant_dto_1.UpdateTenantDto !== "undefined" && update_tenant_dto_1.UpdateTenantDto) === "function" ? _d : Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete tenant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/suspend'),
    (0, swagger_1.ApiOperation)({ summary: 'Suspend a tenant (set status to SUSPENDED)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant suspended successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Tenant is already suspended' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "suspend", null);
__decorate([
    (0, common_1.Post)(':id/inactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Inactivate a tenant (set status to INACTIVE)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant inactivated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Tenant is already inactive' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "inactivate", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate a tenant (set status to ACTIVE)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tenant activated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Tenant not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Tenant is already active' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "activate", null);
exports.TenantController = TenantController = __decorate([
    (0, swagger_1.ApiTags)('Tenants'),
    (0, swagger_1.ApiHeader)({
        name: 'X-Tenant-ID',
        description: 'Tenant ID (optional - defaults to Super Admin Tenant ID: 9923a60e-1049-412c-a67c-386157b63ed8)',
        required: false,
    }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, super_admin_guard_1.SuperAdminGuard),
    (0, common_1.Controller)('tenants'),
    __metadata("design:paramtypes", [typeof (_a = typeof tenant_service_1.TenantService !== "undefined" && tenant_service_1.TenantService) === "function" ? _a : Object])
], TenantController);


/***/ }),

/***/ "./apps/admin-service/src/dto/create-tenant.dto.ts":
/*!*********************************************************!*\
  !*** ./apps/admin-service/src/dto/create-tenant.dto.ts ***!
  \*********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CreateTenantDto = exports.FaqDto = exports.PrivacyPolicyDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const class_transformer_1 = __webpack_require__(/*! class-transformer */ "class-transformer");
const tenant_entity_1 = __webpack_require__(/*! ../entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
class PrivacyPolicyDto {
    title;
    description;
}
exports.PrivacyPolicyDto = PrivacyPolicyDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PrivacyPolicyDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PrivacyPolicyDto.prototype, "description", void 0);
class FaqDto {
    question;
    answer;
}
exports.FaqDto = FaqDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FaqDto.prototype, "question", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FaqDto.prototype, "answer", void 0);
class CreateTenantDto {
    name;
    email;
    dbName;
    subDomain;
    customDomain;
    logoUrl;
    bannerUrl;
    dbUsername;
    dbPassword;
    dbSmtp;
    status;
    contactEmail;
    contactPhone;
    phoneCountryCode;
    address;
    city;
    state;
    country;
    postalCode;
    nationalIdNumber;
    gender;
    monthlyPaymentStatus;
    companyName;
    registrationNumber;
    taxId;
    website;
    industry;
    timezone;
    locale;
    currency;
    dateFormat;
    timeFormat;
    subscriptionPlan;
    billingEmail;
    subscriptionStartDate;
    subscriptionEndDate;
    trialEndDate;
    maxUsers;
    maxEvents;
    maxStorageBytes;
    maxAttendeesPerEvent;
    primaryColor;
    secondaryColor;
    faviconUrl;
    aboutPage;
    privacyPolicies;
    faqs;
    termsAndConditions;
    socialFacebook;
    socialTwitter;
    socialInstagram;
    socialYoutube;
    enabledFeatures;
    settings;
    notes;
    tags;
}
exports.CreateTenantDto = CreateTenantDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "dbName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[a-z0-9-]+$/, { message: 'Subdomain can only contain lowercase letters, numbers, and hyphens' }),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "subDomain", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "customDomain", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "logoUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "bannerUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "dbUsername", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "dbPassword", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "dbSmtp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['ACTIVE', 'INACTIVE']),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "contactEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "contactPhone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "phoneCountryCode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "city", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "state", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "country", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "postalCode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "nationalIdNumber", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(tenant_entity_1.Gender),
    __metadata("design:type", typeof (_a = typeof tenant_entity_1.Gender !== "undefined" && tenant_entity_1.Gender) === "function" ? _a : Object)
], CreateTenantDto.prototype, "gender", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(tenant_entity_1.MonthlyPaymentStatus),
    __metadata("design:type", typeof (_b = typeof tenant_entity_1.MonthlyPaymentStatus !== "undefined" && tenant_entity_1.MonthlyPaymentStatus) === "function" ? _b : Object)
], CreateTenantDto.prototype, "monthlyPaymentStatus", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "companyName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "registrationNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "taxId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "website", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "industry", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "timezone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "locale", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "currency", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "dateFormat", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "timeFormat", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(tenant_entity_1.SubscriptionPlan),
    __metadata("design:type", typeof (_c = typeof tenant_entity_1.SubscriptionPlan !== "undefined" && tenant_entity_1.SubscriptionPlan) === "function" ? _c : Object)
], CreateTenantDto.prototype, "subscriptionPlan", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "billingEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "subscriptionStartDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "subscriptionEndDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "trialEndDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateTenantDto.prototype, "maxUsers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateTenantDto.prototype, "maxEvents", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateTenantDto.prototype, "maxStorageBytes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateTenantDto.prototype, "maxAttendeesPerEvent", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^#[0-9A-Fa-f]{6}$/, { message: 'Primary color must be a valid hex color (e.g., #FF5733)' }),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "primaryColor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^#[0-9A-Fa-f]{6}$/, { message: 'Secondary color must be a valid hex color (e.g., #33FF57)' }),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "secondaryColor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "faviconUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateTenantDto.prototype, "aboutPage", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PrivacyPolicyDto),
    __metadata("design:type", Array)
], CreateTenantDto.prototype, "privacyPolicies", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => FaqDto),
    __metadata("design:type", Array)
], CreateTenantDto.prototype, "faqs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "termsAndConditions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "socialFacebook", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "socialTwitter", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "socialInstagram", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "socialYoutube", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", typeof (_d = typeof Record !== "undefined" && Record) === "function" ? _d : Object)
], CreateTenantDto.prototype, "enabledFeatures", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", typeof (_e = typeof Record !== "undefined" && Record) === "function" ? _e : Object)
], CreateTenantDto.prototype, "settings", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateTenantDto.prototype, "tags", void 0);


/***/ }),

/***/ "./apps/admin-service/src/dto/query-tenant.dto.ts":
/*!********************************************************!*\
  !*** ./apps/admin-service/src/dto/query-tenant.dto.ts ***!
  \********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.QueryTenantDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const class_transformer_1 = __webpack_require__(/*! class-transformer */ "class-transformer");
const tenant_entity_1 = __webpack_require__(/*! ../entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
class QueryTenantDto {
    search;
    page = 1;
    limit = 10;
    sortBy = 'name';
    sortOrder = 'ASC';
    status;
    industry;
}
exports.QueryTenantDto = QueryTenantDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryTenantDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], QueryTenantDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], QueryTenantDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryTenantDto.prototype, "sortBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryTenantDto.prototype, "sortOrder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(tenant_entity_1.TenantStatus),
    __metadata("design:type", typeof (_a = typeof tenant_entity_1.TenantStatus !== "undefined" && tenant_entity_1.TenantStatus) === "function" ? _a : Object)
], QueryTenantDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryTenantDto.prototype, "industry", void 0);


/***/ }),

/***/ "./apps/admin-service/src/dto/update-tenant.dto.ts":
/*!*********************************************************!*\
  !*** ./apps/admin-service/src/dto/update-tenant.dto.ts ***!
  \*********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.UpdateTenantDto = void 0;
const mapped_types_1 = __webpack_require__(/*! @nestjs/mapped-types */ "@nestjs/mapped-types");
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const create_tenant_dto_1 = __webpack_require__(/*! ./create-tenant.dto */ "./apps/admin-service/src/dto/create-tenant.dto.ts");
class UpdateTenantDto extends (0, mapped_types_1.PartialType)(create_tenant_dto_1.CreateTenantDto) {
    status;
}
exports.UpdateTenantDto = UpdateTenantDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['ACTIVE', 'INACTIVE']),
    __metadata("design:type", String)
], UpdateTenantDto.prototype, "status", void 0);


/***/ }),

/***/ "./apps/admin-service/src/entities/tenant.entity.ts":
/*!**********************************************************!*\
  !*** ./apps/admin-service/src/entities/tenant.entity.ts ***!
  \**********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b, _c, _d, _e, _f, _g, _h, _j;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = exports.MonthlyPaymentStatus = exports.Gender = exports.SubscriptionPlan = exports.TenantStatus = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
var TenantStatus;
(function (TenantStatus) {
    TenantStatus["ACTIVE"] = "ACTIVE";
    TenantStatus["INACTIVE"] = "INACTIVE";
    TenantStatus["SUSPENDED"] = "SUSPENDED";
    TenantStatus["TRIAL"] = "TRIAL";
})(TenantStatus || (exports.TenantStatus = TenantStatus = {}));
var SubscriptionPlan;
(function (SubscriptionPlan) {
    SubscriptionPlan["FREE"] = "FREE";
    SubscriptionPlan["BASIC"] = "BASIC";
    SubscriptionPlan["PROFESSIONAL"] = "PROFESSIONAL";
    SubscriptionPlan["ENTERPRISE"] = "ENTERPRISE";
})(SubscriptionPlan || (exports.SubscriptionPlan = SubscriptionPlan = {}));
var Gender;
(function (Gender) {
    Gender["MALE"] = "MALE";
    Gender["FEMALE"] = "FEMALE";
    Gender["OTHER"] = "OTHER";
    Gender["PREFER_NOT_TO_SAY"] = "PREFER_NOT_TO_SAY";
})(Gender || (exports.Gender = Gender = {}));
var MonthlyPaymentStatus;
(function (MonthlyPaymentStatus) {
    MonthlyPaymentStatus["PAID"] = "PAID";
    MonthlyPaymentStatus["UNPAID"] = "UNPAID";
})(MonthlyPaymentStatus || (exports.MonthlyPaymentStatus = MonthlyPaymentStatus = {}));
let Tenant = class Tenant {
    id;
    name;
    subDomain;
    customDomain;
    dbName;
    schemas;
    dbUsername;
    dbPassword;
    contactEmail;
    contactPhone;
    address;
    city;
    state;
    country;
    postalCode;
    companyName;
    registrationNumber;
    taxId;
    website;
    industry;
    timezone;
    locale;
    currency;
    dateFormat;
    timeFormat;
    subscriptionPlan;
    billingEmail;
    subscriptionStartDate;
    subscriptionEndDate;
    trialEndDate;
    maxUsers;
    maxEvents;
    maxStorageBytes;
    maxAttendeesPerEvent;
    logoUrl;
    logoFilename;
    logoOriginalName;
    bannerUrl;
    bannerFilename;
    bannerOriginalName;
    faviconUrl;
    faviconFilename;
    faviconOriginalName;
    primaryColor;
    secondaryColor;
    phoneCountryCode;
    nationalIdNumber;
    gender;
    monthlyPaymentStatus;
    dbSmtp;
    aboutPage;
    privacyPolicies;
    faqs;
    termsAndConditions;
    socialFacebook;
    socialTwitter;
    socialInstagram;
    socialYoutube;
    enabledFeatures;
    settings;
    notes;
    tags;
    status;
    isDeleted;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
};
exports.Tenant = Tenant;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Tenant.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, name: 'name' }),
    __metadata("design:type", String)
], Tenant.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, name: 'sub_domain' }),
    __metadata("design:type", String)
], Tenant.prototype, "subDomain", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, nullable: true, name: 'custom_domain' }),
    __metadata("design:type", String)
], Tenant.prototype, "customDomain", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, name: 'db_name' }),
    __metadata("design:type", String)
], Tenant.prototype, "dbName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'schemas' }),
    __metadata("design:type", String)
], Tenant.prototype, "schemas", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'db_username' }),
    __metadata("design:type", String)
], Tenant.prototype, "dbUsername", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'db_password' }),
    __metadata("design:type", String)
], Tenant.prototype, "dbPassword", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'contact_email' }),
    __metadata("design:type", String)
], Tenant.prototype, "contactEmail", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'contact_phone' }),
    __metadata("design:type", String)
], Tenant.prototype, "contactPhone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true, name: 'address' }),
    __metadata("design:type", String)
], Tenant.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'city' }),
    __metadata("design:type", String)
], Tenant.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'state' }),
    __metadata("design:type", String)
], Tenant.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'country' }),
    __metadata("design:type", String)
], Tenant.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'postal_code' }),
    __metadata("design:type", String)
], Tenant.prototype, "postalCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'company_name' }),
    __metadata("design:type", String)
], Tenant.prototype, "companyName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'registration_number' }),
    __metadata("design:type", String)
], Tenant.prototype, "registrationNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'tax_id' }),
    __metadata("design:type", String)
], Tenant.prototype, "taxId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'website' }),
    __metadata("design:type", String)
], Tenant.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'industry' }),
    __metadata("design:type", String)
], Tenant.prototype, "industry", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'UTC', name: 'timezone' }),
    __metadata("design:type", String)
], Tenant.prototype, "timezone", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'en', name: 'locale' }),
    __metadata("design:type", String)
], Tenant.prototype, "locale", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'USD', name: 'currency' }),
    __metadata("design:type", String)
], Tenant.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'MM/DD/YYYY', name: 'date_format' }),
    __metadata("design:type", String)
], Tenant.prototype, "dateFormat", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'HH:mm', name: 'time_format' }),
    __metadata("design:type", String)
], Tenant.prototype, "timeFormat", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: SubscriptionPlan, default: SubscriptionPlan.FREE, name: 'subscription_plan' }),
    __metadata("design:type", String)
], Tenant.prototype, "subscriptionPlan", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'billing_email' }),
    __metadata("design:type", String)
], Tenant.prototype, "billingEmail", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true, name: 'subscription_start_date' }),
    __metadata("design:type", typeof (_a = typeof Date !== "undefined" && Date) === "function" ? _a : Object)
], Tenant.prototype, "subscriptionStartDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true, name: 'subscription_end_date' }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
], Tenant.prototype, "subscriptionEndDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true, name: 'trial_end_date' }),
    __metadata("design:type", typeof (_c = typeof Date !== "undefined" && Date) === "function" ? _c : Object)
], Tenant.prototype, "trialEndDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 10, name: 'max_users' }),
    __metadata("design:type", Number)
], Tenant.prototype, "maxUsers", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 100, name: 'max_events' }),
    __metadata("design:type", Number)
], Tenant.prototype, "maxEvents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 1073741824, name: 'max_storage_bytes' }),
    __metadata("design:type", Number)
], Tenant.prototype, "maxStorageBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1000, name: 'max_attendees_per_event' }),
    __metadata("design:type", Number)
], Tenant.prototype, "maxAttendeesPerEvent", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'logo_url' }),
    __metadata("design:type", String)
], Tenant.prototype, "logoUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'logo_filename' }),
    __metadata("design:type", String)
], Tenant.prototype, "logoFilename", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'logo_original_name' }),
    __metadata("design:type", String)
], Tenant.prototype, "logoOriginalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'banner_url' }),
    __metadata("design:type", String)
], Tenant.prototype, "bannerUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'banner_filename' }),
    __metadata("design:type", String)
], Tenant.prototype, "bannerFilename", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'banner_original_name' }),
    __metadata("design:type", String)
], Tenant.prototype, "bannerOriginalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'favicon_url' }),
    __metadata("design:type", String)
], Tenant.prototype, "faviconUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'favicon_filename' }),
    __metadata("design:type", String)
], Tenant.prototype, "faviconFilename", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'favicon_original_name' }),
    __metadata("design:type", String)
], Tenant.prototype, "faviconOriginalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'primary_color' }),
    __metadata("design:type", String)
], Tenant.prototype, "primaryColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'secondary_color' }),
    __metadata("design:type", String)
], Tenant.prototype, "secondaryColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'phone_country_code' }),
    __metadata("design:type", String)
], Tenant.prototype, "phoneCountryCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'national_id_number' }),
    __metadata("design:type", String)
], Tenant.prototype, "nationalIdNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: Gender, name: 'gender' }),
    __metadata("design:type", String)
], Tenant.prototype, "gender", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: MonthlyPaymentStatus, default: MonthlyPaymentStatus.UNPAID, name: 'monthly_payment_status' }),
    __metadata("design:type", String)
], Tenant.prototype, "monthlyPaymentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'db_smtp' }),
    __metadata("design:type", String)
], Tenant.prototype, "dbSmtp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'about_page' }),
    __metadata("design:type", Object)
], Tenant.prototype, "aboutPage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'privacy_policies' }),
    __metadata("design:type", typeof (_d = typeof Array !== "undefined" && Array) === "function" ? _d : Object)
], Tenant.prototype, "privacyPolicies", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'faqs' }),
    __metadata("design:type", typeof (_e = typeof Array !== "undefined" && Array) === "function" ? _e : Object)
], Tenant.prototype, "faqs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true, name: 'terms_and_conditions' }),
    __metadata("design:type", String)
], Tenant.prototype, "termsAndConditions", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'social_facebook' }),
    __metadata("design:type", String)
], Tenant.prototype, "socialFacebook", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'social_twitter' }),
    __metadata("design:type", String)
], Tenant.prototype, "socialTwitter", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'social_instagram' }),
    __metadata("design:type", String)
], Tenant.prototype, "socialInstagram", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'social_youtube' }),
    __metadata("design:type", String)
], Tenant.prototype, "socialYoutube", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'enabled_features' }),
    __metadata("design:type", typeof (_f = typeof Record !== "undefined" && Record) === "function" ? _f : Object)
], Tenant.prototype, "enabledFeatures", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'settings' }),
    __metadata("design:type", typeof (_g = typeof Record !== "undefined" && Record) === "function" ? _g : Object)
], Tenant.prototype, "settings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true, name: 'notes' }),
    __metadata("design:type", String)
], Tenant.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', array: true, nullable: true, name: 'tags' }),
    __metadata("design:type", Array)
], Tenant.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE, name: 'status' }),
    __metadata("design:type", String)
], Tenant.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false, name: 'is_deleted' }),
    __metadata("design:type", Boolean)
], Tenant.prototype, "isDeleted", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'created_by' }),
    __metadata("design:type", String)
], Tenant.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'updated_by' }),
    __metadata("design:type", String)
], Tenant.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", typeof (_h = typeof Date !== "undefined" && Date) === "function" ? _h : Object)
], Tenant.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", typeof (_j = typeof Date !== "undefined" && Date) === "function" ? _j : Object)
], Tenant.prototype, "updatedAt", void 0);
exports.Tenant = Tenant = __decorate([
    (0, typeorm_1.Entity)({ name: 'tenants', schema: 'admin' })
], Tenant);


/***/ }),

/***/ "./apps/admin-service/src/guard/super-admin.guard.ts":
/*!***********************************************************!*\
  !*** ./apps/admin-service/src/guard/super-admin.guard.ts ***!
  \***********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SuperAdminGuard_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.SuperAdminGuard = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
let SuperAdminGuard = SuperAdminGuard_1 = class SuperAdminGuard {
    configService;
    dataSource;
    logger = new common_1.Logger(SuperAdminGuard_1.name);
    constructor(configService, dataSource) {
        this.configService = configService;
        this.dataSource = dataSource;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user || !user.userId) {
            throw new common_1.UnauthorizedException('User not authenticated');
        }
        try {
            const schemaUser = this.configService.get('DB_SCHEMA_USER') || 'user';
            const roleCheck = await this.dataSource.query(`
                SELECT COUNT(*) as count
                FROM "${schemaUser}"."user_roles" ur
                JOIN "${schemaUser}"."roles" r ON r.id = ur.role_id
                WHERE ur.user_id = $1 AND r.name = 'SUPER_ADMIN'
            `, [user.userId]);
            if (parseInt(roleCheck[0]?.count || '0') > 0) {
                return true;
            }
            const permissionCheck = await this.dataSource.query(`
                SELECT COUNT(*) as count
                FROM "${schemaUser}"."user_permissions" up
                JOIN "${schemaUser}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1 AND p.name = 'ALL'
            `, [user.userId]);
            if (parseInt(permissionCheck[0]?.count || '0') > 0) {
                return true;
            }
            throw new common_1.ForbiddenException('Access denied. Super Admin privileges required.');
        }
        catch (error) {
            if (error instanceof common_1.ForbiddenException || error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            this.logger.error(`Error checking super admin access: ${error.message}`);
            throw new common_1.ForbiddenException('Unable to verify super admin privileges');
        }
    }
};
exports.SuperAdminGuard = SuperAdminGuard;
exports.SuperAdminGuard = SuperAdminGuard = SuperAdminGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object, typeof (_b = typeof typeorm_1.DataSource !== "undefined" && typeorm_1.DataSource) === "function" ? _b : Object])
], SuperAdminGuard);


/***/ }),

/***/ "./apps/admin-service/src/interceptors/parse-form-data.interceptor.ts":
/*!****************************************************************************!*\
  !*** ./apps/admin-service/src/interceptors/parse-form-data.interceptor.ts ***!
  \****************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ParseFormDataInterceptor = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
let ParseFormDataInterceptor = class ParseFormDataInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        if (request.is('multipart/form-data') && request.body) {
            const body = request.body;
            const jsonFields = ['privacyPolicies', 'faqs', 'aboutPage', 'enabledFeatures', 'settings', 'tags'];
            for (const field of jsonFields) {
                if (body[field] && typeof body[field] === 'string') {
                    try {
                        const parsed = JSON.parse(body[field]);
                        body[field] = parsed;
                    }
                    catch (e) {
                        if (body[field].trim() === '') {
                            delete body[field];
                        }
                    }
                }
            }
            if (Array.isArray(body.privacyPolicies)) {
                body.privacyPolicies = body.privacyPolicies.map((item) => {
                    if (item && typeof item === 'object') {
                        const { id, ...rest } = item;
                        return rest;
                    }
                    return item;
                });
            }
            if (Array.isArray(body.faqs)) {
                body.faqs = body.faqs.map((item) => {
                    if (item && typeof item === 'object') {
                        const { id, ...rest } = item;
                        return rest;
                    }
                    return item;
                });
            }
            const optionalStringFields = [
                'adminMiddleName', 'contactEmail', 'contactPhone', 'phoneCountryCode',
                'address', 'city', 'state', 'country', 'postalCode', 'nationalIdNumber',
                'companyName', 'registrationNumber', 'taxId', 'website', 'industry',
                'timezone', 'locale', 'currency', 'dateFormat', 'timeFormat',
                'billingEmail', 'logoUrl', 'bannerUrl', 'faviconUrl',
                'primaryColor', 'secondaryColor', 'termsAndConditions',
                'socialFacebook', 'socialTwitter', 'socialInstagram', 'socialYoutube',
                'notes', 'dbName', 'dbUsername', 'dbPassword', 'dbSmtp', 'customDomain'
            ];
            for (const field of optionalStringFields) {
                if (body[field] === '' || body[field] === null) {
                    delete body[field];
                }
            }
            const requiredAdminFields = ['adminEmail', 'adminPassword', 'adminFirstName', 'adminLastName', 'adminMobileNumber', 'adminUserName'];
            for (const field of requiredAdminFields) {
                if (body[field] === '' || body[field] === null) {
                    if (body[field] === null) {
                        body[field] = '';
                    }
                }
            }
        }
        return next.handle();
    }
};
exports.ParseFormDataInterceptor = ParseFormDataInterceptor;
exports.ParseFormDataInterceptor = ParseFormDataInterceptor = __decorate([
    (0, common_1.Injectable)()
], ParseFormDataInterceptor);


/***/ }),

/***/ "./apps/admin-service/src/interceptors/transform-response.interceptor.ts":
/*!*******************************************************************************!*\
  !*** ./apps/admin-service/src/interceptors/transform-response.interceptor.ts ***!
  \*******************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TransformResponseInterceptor = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const operators_1 = __webpack_require__(/*! rxjs/operators */ "rxjs/operators");
let TransformResponseInterceptor = class TransformResponseInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode || common_1.HttpStatus.OK;
        const path = request.url;
        return next.handle().pipe((0, operators_1.map)((data) => {
            if (data && typeof data === 'object' && 'statusCode' in data && 'data' in data) {
                return {
                    ...data,
                    timestamp: new Date().toISOString(),
                    path,
                };
            }
            if (data && typeof data === 'object' && 'data' in data && 'meta' in data) {
                const { data: responseData, meta } = data;
                return {
                    statusCode,
                    message: 'Success',
                    data: responseData,
                    page: meta.page,
                    size: meta.limit,
                    total: meta.total,
                    totalPages: meta.totalPages,
                    timestamp: new Date().toISOString(),
                    path,
                };
            }
            if (data && typeof data === 'object' && 'message' in data) {
                return {
                    statusCode,
                    message: data.message,
                    data: data.id ? { id: data.id, ...data } : data,
                    timestamp: new Date().toISOString(),
                    path,
                };
            }
            return {
                statusCode,
                message: 'Success',
                data: data,
                timestamp: new Date().toISOString(),
                path,
            };
        }));
    }
};
exports.TransformResponseInterceptor = TransformResponseInterceptor;
exports.TransformResponseInterceptor = TransformResponseInterceptor = __decorate([
    (0, common_1.Injectable)()
], TransformResponseInterceptor);


/***/ }),

/***/ "./apps/admin-service/src/main.ts":
/*!****************************************!*\
  !*** ./apps/admin-service/src/main.ts ***!
  \****************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", ({ value: true }));
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const app_module_1 = __webpack_require__(/*! ./app.module */ "./apps/admin-service/src/app.module.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const bodyParser = __importStar(__webpack_require__(/*! body-parser */ "body-parser"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-Tenant-ID, x-tenant-id',
        credentials: true,
    });
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('ADMIN_SERVICE_PORT') || 8082;
    const SUPER_ADMIN_TENANT_ID = configService.get('SUPER_ADMIN_TENANT_ID') || '9923a60e-1049-412c-a67c-386157b63ed8';
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Event Core - Admin Service APIs')
        .setDescription('Handles tenant management and admin operations. Default Tenant ID: ' + SUPER_ADMIN_TENANT_ID)
        .setVersion('1.0')
        .addBearerAuth()
        .addServer(`http://localhost:${port}`)
        .addApiKey({
        type: 'apiKey',
        name: 'X-Tenant-ID',
        in: 'header',
        description: `Tenant ID for multi-tenancy. If not provided, defaults to Super Admin Tenant ID: ${SUPER_ADMIN_TENANT_ID}`,
    }, 'X-Tenant-ID')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            defaultModelsExpandDepth: -1,
            requestInterceptor: (req) => {
                if (!req.headers['x-tenant-id']) {
                    req.headers['x-tenant-id'] = SUPER_ADMIN_TENANT_ID;
                }
                return req;
            },
        },
        customSiteTitle: 'Event Core - Admin Service API',
        customCss: `
            .swagger-ui .topbar { display: none; }
            .swagger-ui .info { margin: 20px 0; }
        `,
    });
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });
    await app.listen(port);
    console.log(`✅ Admin service running on http://localhost:${port}`);
    console.log(`📚 Swagger UI available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
    console.log(`🔑 Default Tenant ID: ${SUPER_ADMIN_TENANT_ID} (used when X-Tenant-ID header is not provided)`);
}
bootstrap();


/***/ }),

/***/ "./apps/admin-service/src/services/file-upload.service.ts":
/*!****************************************************************!*\
  !*** ./apps/admin-service/src/services/file-upload.service.ts ***!
  \****************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var FileUploadService_1;
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.FileUploadService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const fs = __importStar(__webpack_require__(/*! fs */ "fs"));
const path = __importStar(__webpack_require__(/*! path */ "path"));
const uuid_1 = __webpack_require__(/*! uuid */ "uuid");
let FileUploadService = FileUploadService_1 = class FileUploadService {
    configService;
    logger = new common_1.Logger(FileUploadService_1.name);
    uploadDir;
    constructor(configService) {
        this.configService = configService;
        this.uploadDir = this.configService.get('UPLOAD_DIR') ||
            path.join(process.cwd(), 'uploads', 'tenants');
        this.ensureUploadDirectory();
    }
    ensureUploadDirectory() {
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
            this.logger.log(`✅ Created upload directory: ${this.uploadDir}`);
        }
    }
    async saveFile(file, subfolder) {
        try {
            const targetDir = subfolder
                ? path.join(this.uploadDir, subfolder)
                : this.uploadDir;
            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
            }
            const fileExtension = path.extname(file.originalname);
            const uniqueFilename = `${(0, uuid_1.v4)()}${fileExtension}`;
            const filePath = path.join(targetDir, uniqueFilename);
            fs.writeFileSync(filePath, file.buffer);
            const relativePath = path.relative(process.cwd(), filePath).replace(/\\/g, '/');
            this.logger.log(`✅ File saved: ${relativePath}`);
            return {
                path: relativePath,
                filename: uniqueFilename,
                originalName: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
            };
        }
        catch (error) {
            this.logger.error(`❌ Failed to save file: ${error.message}`, error.stack);
            throw new Error(`Failed to save file: ${error.message}`);
        }
    }
    async deleteFile(filePath) {
        try {
            const fullPath = path.isAbsolute(filePath)
                ? filePath
                : path.join(process.cwd(), filePath);
            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
                this.logger.log(`✅ File deleted: ${filePath}`);
            }
        }
        catch (error) {
            this.logger.error(`❌ Failed to delete file: ${error.message}`);
        }
    }
    getFileUrl(filePath) {
        if (!filePath)
            return null;
        const baseUrl = this.configService.get('FILE_SERVER_URL') || '';
        return baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }
};
exports.FileUploadService = FileUploadService;
exports.FileUploadService = FileUploadService = FileUploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], FileUploadService);


/***/ }),

/***/ "./apps/admin-service/src/services/rbac.service.ts":
/*!*********************************************************!*\
  !*** ./apps/admin-service/src/services/rbac.service.ts ***!
  \*********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RbacService_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RbacService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
let RbacService = RbacService_1 = class RbacService {
    dataSource;
    configService;
    logger = new common_1.Logger(RbacService_1.name);
    constructor(dataSource, configService) {
        this.dataSource = dataSource;
        this.configService = configService;
    }
    async ensureRBAC() {
        try {
            const schemaUser = this.configService.get('DB_SCHEMA_USER');
            if (!schemaUser) {
                throw new Error('DB_SCHEMA_USER configuration is missing');
            }
            await this.createRolesTable(schemaUser);
            await this.createPermissionsTable(schemaUser);
            await this.createRolePermissionsTable(schemaUser);
            await this.createUsersTable(schemaUser);
            await this.createUserPermissionsTable(schemaUser);
            await this.createUserRolesTable(schemaUser);
            await this.insertDefaultRolesAndPermissions(schemaUser);
            this.logger.log('✅ RBAC tables and default roles/permissions initialized successfully');
        }
        catch (error) {
            this.logger.error(`❌ Failed to initialize RBAC: ${error.message}`, error.stack);
            throw new Error(`RBAC initialization failed: ${error.message}`);
        }
    }
    async createRolesTable(schema) {
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_roles" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."roles" CASCADE;`);
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."roles"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        try {
            await this.dataSource.query(`
                ALTER TABLE "${schema}"."roles" 
                DROP CONSTRAINT IF EXISTS roles_name_not_null;
            `);
            await this.dataSource.query(`
                ALTER TABLE "${schema}"."roles" 
                ADD CONSTRAINT roles_name_not_null CHECK (name IS NOT NULL);
            `);
        }
        catch (e) {
            if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                throw e;
            }
            this.logger.log(`ℹ️  Roles constraint already exists, skipping`);
        }
        this.logger.log(`✅ Roles table created in schema: ${schema}`);
    }
    async createPermissionsTable(schema) {
        try {
            const tableExists = await this.dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [schema]);
            if (tableExists[0]?.exists) {
                await this.dataSource.query(`
                    DELETE FROM "${schema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = '';
                `);
                this.logger.log(`🧹 Cleaned up invalid permissions from ${schema}.permissions`);
            }
        }
        catch (e) {
            this.logger.log(`ℹ️  Permissions table doesn't exist yet, will create fresh`);
        }
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_permissions" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await this.dataSource.query(`DROP TABLE IF EXISTS "${schema}"."permissions" CASCADE;`);
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."permissions"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        try {
            await this.dataSource.query(`
                ALTER TABLE "${schema}"."permissions" 
                ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
            `);
        }
        catch (e) {
            if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                throw e;
            }
            this.logger.log(`ℹ️  Constraint already exists, skipping`);
        }
        this.logger.log(`✅ Permissions table created in schema: ${schema}`);
    }
    async createRolePermissionsTable(schema) {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."role_permissions"
            (
                role_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ Role-Permissions junction table created in schema: ${schema}`);
    }
    async createUsersTable(schema) {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."users"
            (
                id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                first_name         VARCHAR(255),
                middle_name        VARCHAR(255),
                last_name          VARCHAR(255),
                full_name          VARCHAR(255) NOT NULL,
                password           VARCHAR(255),
                mobile_number      VARCHAR(50)  NOT NULL UNIQUE,
                user_name          VARCHAR(100) NOT NULL UNIQUE,
                email              VARCHAR(255) NOT NULL UNIQUE,
                is_active          BOOLEAN          DEFAULT true,
                is_deleted         BOOLEAN          DEFAULT false,
                is_first_login     BOOLEAN          DEFAULT true,
                password_changed_at TIMESTAMP,
                oauth_provider     VARCHAR(50),
                oauth_id           VARCHAR(255),
                theme              VARCHAR(255)     DEFAULT 'light' NOT NULL
            );
        `);
        try {
            const themeColumnExists = await this.dataSource.query(`
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = $1 
                AND table_name = 'users' 
                AND column_name = 'theme';
            `, [schema]);
            if (themeColumnExists.length === 0) {
                this.logger.log(`📝 Adding theme column to "${schema}"."users" table...`);
                await this.dataSource.query(`
                    ALTER TABLE "${schema}"."users" 
                    ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                `);
                this.logger.log(`✅ Theme column added successfully`);
                await this.dataSource.query(`
                    UPDATE "${schema}"."users" 
                    SET theme = 'light' 
                    WHERE theme IS NULL OR theme = '';
                `);
            }
        }
        catch (error) {
            if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                this.logger.log(`ℹ️  Theme column check: ${error.message}`);
            }
        }
        this.logger.log(`✅ Users table created in schema: ${schema}`);
    }
    async createUserPermissionsTable(schema) {
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."user_permissions"
            (
                user_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (user_id, permission_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ User-Permissions junction table created in schema: ${schema}`);
    }
    async createUserRolesTable(schema) {
        await this.dataSource.query(`
            CREATE TABLE "${schema}"."user_roles"
            (
                user_id UUID NOT NULL,
                role_id UUID NOT NULL,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE
            );
        `);
        this.logger.log(`✅ User-Roles junction table created in schema: ${schema}`);
    }
    async insertDefaultRolesAndPermissions(schema) {
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."permissions" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        try {
            await this.dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('SUPER_ADMIN', 'Super Administrator with full system access')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);
        await this.dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('BUYER', 'Buyer/Customer role for event attendees and purchasers')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);
        const permissions = [
            { name: 'CREATE', description: 'Permission to create resources' },
            { name: 'READ', description: 'Permission to read resources' },
            { name: 'UPDATE', description: 'Permission to update resources' },
            { name: 'DELETE', description: 'Permission to delete resources' },
            { name: 'ALL', description: 'Full access to all operations' },
        ];
        for (const perm of permissions) {
            if (!perm.name || typeof perm.name !== 'string' || perm.name.trim() === '') {
                this.logger.error(`❌ Skipping permission with invalid name: ${JSON.stringify(perm)}`);
                continue;
            }
            const trimmedName = perm.name.trim();
            await this.dataSource.query(`
                INSERT INTO "${schema}"."permissions" ("name", "description")
                VALUES ($1, $2)
                ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
            `, [trimmedName, perm.description || null]);
            this.logger.debug(`✅ Inserted/updated permission: ${trimmedName}`);
        }
        await this.dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'SUPER_ADMIN'
              AND p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);
        this.logger.log(`✅ Default roles and permissions inserted in schema: ${schema}`);
    }
};
exports.RbacService = RbacService;
exports.RbacService = RbacService = RbacService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_1.DataSource !== "undefined" && typeorm_1.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
], RbacService);


/***/ }),

/***/ "./apps/admin-service/src/services/super-admin.service.ts":
/*!****************************************************************!*\
  !*** ./apps/admin-service/src/services/super-admin.service.ts ***!
  \****************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SuperAdminService_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.SuperAdminService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const bcrypt = __importStar(__webpack_require__(/*! bcrypt */ "bcrypt"));
let SuperAdminService = SuperAdminService_1 = class SuperAdminService {
    dataSource;
    configService;
    logger = new common_1.Logger(SuperAdminService_1.name);
    constructor(dataSource, configService) {
        this.dataSource = dataSource;
        this.configService = configService;
    }
    async ensureDefaultSuperAdmin() {
        try {
            const schemaUser = this.configService.get('DB_SCHEMA_USER');
            if (!schemaUser) {
                throw new Error('DB_SCHEMA_USER configuration is missing');
            }
            const superAdminConfig = this.getSuperAdminConfig();
            const existingUser = await this.dataSource.query(`
                SELECT id FROM "${schemaUser}"."users"
                WHERE email = $1
            `, [superAdminConfig.email]);
            let userId;
            if (existingUser.length > 0) {
                userId = existingUser[0].id;
                this.logger.log(`ℹ️  Super admin user already exists: ${superAdminConfig.email}`);
                await this.ensureSuperAdminRoleAndPermissions(schemaUser, userId);
                this.logger.log(`✅ Super admin role and permissions verified for: ${superAdminConfig.email}`);
                return;
            }
            const hashedPassword = await bcrypt.hash(superAdminConfig.password, 10);
            const userResult = await this.dataSource.query(`
                INSERT INTO "${schemaUser}"."users" 
                (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted, theme)
                VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false, 'light')
                RETURNING id
            `, [
                superAdminConfig.firstName,
                superAdminConfig.middleName,
                superAdminConfig.lastName,
                superAdminConfig.fullName,
                superAdminConfig.mobileNumber,
                superAdminConfig.userName,
                superAdminConfig.email,
                hashedPassword,
            ]);
            userId = userResult[0].id;
            await this.ensureSuperAdminRoleAndPermissions(schemaUser, userId);
            this.logger.log(`✅ Super admin user created successfully: ${superAdminConfig.email}`);
        }
        catch (error) {
            this.logger.error(`❌ Failed to create super admin: ${error.message}`, error.stack);
            throw new Error(`Super admin creation failed: ${error.message}`);
        }
    }
    getSuperAdminConfig() {
        return {
            email: process.env.SUPER_ADMIN_EMAIL || 'owner@event-core.com',
            password: process.env.SUPER_ADMIN_PASSWORD || 'event@core#master',
            firstName: process.env.SUPER_ADMIN_FIRST_NAME || 'Event',
            middleName: process.env.SUPER_ADMIN_MIDDLE_NAME || 'Core',
            lastName: process.env.SUPER_ADMIN_LAST_NAME || 'Owner',
            fullName: process.env.SUPER_ADMIN_FULL_NAME || 'Event Core Owner',
            mobileNumber: process.env.SUPER_ADMIN_MOBILE || '03001234567',
            userName: process.env.SUPER_ADMIN_USERNAME || 'saasOwner',
        };
    }
    async ensureSuperAdminRoleAndPermissions(schema, userId) {
        await this.linkUserToRole(schema, userId, 'SUPER_ADMIN');
        const roleResult = await this.dataSource.query(`
            SELECT id FROM "${schema}"."roles" WHERE name = 'SUPER_ADMIN'
        `);
        if (roleResult.length > 0) {
            const roleId = roleResult[0].id;
            await this.dataSource.query(`
                INSERT INTO "${schema}"."user_permissions" ("user_id", "permission_id")
                SELECT $1, rp.permission_id
                FROM "${schema}"."role_permissions" rp
                WHERE rp.role_id = $2
                AND NOT EXISTS (
                    SELECT 1
                    FROM "${schema}"."user_permissions" up
                    WHERE up.user_id = $1 AND up.permission_id = rp.permission_id
                )
            `, [userId, roleId]);
        }
        await this.linkUserToPermission(schema, userId, 'ALL');
    }
    async linkUserToPermission(schema, userId, permissionName) {
        const result = await this.dataSource.query(`
            INSERT INTO "${schema}"."user_permissions" ("user_id", "permission_id")
            SELECT $1, p.id
            FROM "${schema}"."permissions" p
            WHERE p.name = $2
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_permissions"
                  WHERE user_id = $1 AND permission_id = p.id
              )
            RETURNING user_id;
        `, [userId, permissionName]);
        if (result.length > 0) {
            this.logger.debug(`✅ Linked permission "${permissionName}" to user ${userId}`);
        }
    }
    async linkUserToRole(schema, userId, roleName) {
        const result = await this.dataSource.query(`
            INSERT INTO "${schema}"."user_roles" ("user_id", "role_id")
            SELECT $1, r.id
            FROM "${schema}"."roles" r
            WHERE r.name = $2
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_roles"
                  WHERE user_id = $1 AND role_id = r.id
              )
            RETURNING user_id;
        `, [userId, roleName]);
        if (result.length > 0) {
            this.logger.debug(`✅ Linked role "${roleName}" to user ${userId}`);
        }
    }
};
exports.SuperAdminService = SuperAdminService;
exports.SuperAdminService = SuperAdminService = SuperAdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_1.DataSource !== "undefined" && typeorm_1.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
], SuperAdminService);


/***/ }),

/***/ "./apps/admin-service/src/services/tenant-connection.service.ts":
/*!**********************************************************************!*\
  !*** ./apps/admin-service/src/services/tenant-connection.service.ts ***!
  \**********************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantConnectionService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
let TenantConnectionService = class TenantConnectionService {
    connections = new Map();
    async getTenantConnection(tenant) {
        if (this.connections.has(tenant.dbName)) {
            const existing = this.connections.get(tenant.dbName);
            if (!existing.isInitialized)
                await existing.initialize();
            return existing;
        }
        const options = {
            type: 'postgres',
            host: 'localhost',
            port: 5432,
            username: tenant.dbUsername,
            password: tenant.dbPassword,
            database: tenant.dbName,
            schema: 'public',
            entities: [__dirname + '/../**/*.entity{.ts,.js}'],
            synchronize: true,
        };
        const dataSource = new typeorm_1.DataSource(options);
        await dataSource.initialize();
        this.connections.set(tenant.dbName, dataSource);
        return dataSource;
    }
    removeTenantConnection(dbName) {
        const conn = this.connections.get(dbName);
        if (conn && conn.isInitialized) {
            conn.destroy();
        }
        this.connections.delete(dbName);
    }
    async closeAllConnections() {
        console.log('🔄 Closing all tenant database connections...');
        let closedCount = 0;
        for (const [dbName, connection] of this.connections.entries()) {
            try {
                if (connection && connection.isInitialized) {
                    await connection.destroy();
                    closedCount++;
                    console.log(`✅ Closed tenant connection: ${dbName}`);
                }
            }
            catch (error) {
                console.error(`❌ Error closing tenant connection ${dbName}: ${error.message}`);
            }
        }
        this.connections.clear();
        console.log(`✅ Closed ${closedCount} tenant connection(s)`);
    }
};
exports.TenantConnectionService = TenantConnectionService;
exports.TenantConnectionService = TenantConnectionService = __decorate([
    (0, common_1.Injectable)()
], TenantConnectionService);


/***/ }),

/***/ "./apps/admin-service/src/services/tenant-database-init.service.ts":
/*!*************************************************************************!*\
  !*** ./apps/admin-service/src/services/tenant-database-init.service.ts ***!
  \*************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TenantDatabaseInitService_1;
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantDatabaseInitService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const bcrypt = __importStar(__webpack_require__(/*! bcrypt */ "bcrypt"));
let TenantDatabaseInitService = TenantDatabaseInitService_1 = class TenantDatabaseInitService {
    configService;
    logger = new common_1.Logger(TenantDatabaseInitService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async initializeTenantDatabase(tenantId, dbName, dbUsername, dbPassword, adminUserData) {
        try {
            const schemaAdmin = this.configService.get('DB_SCHEMA_ADMIN') || 'admin';
            const schemaAuth = this.configService.get('DB_SCHEMA_AUTH') || 'auth';
            const schemaUser = this.configService.get('DB_SCHEMA_USER') || 'user';
            const tenantDataSource = new typeorm_1.DataSource({
                type: 'postgres',
                host: this.configService.get('DB_HOST'),
                port: parseInt(this.configService.get('DB_PORT'), 10),
                username: dbUsername,
                password: dbPassword,
                database: dbName,
                entities: [],
            });
            await tenantDataSource.initialize();
            this.logger.log(`✅ Connected to tenant database: ${dbName}`);
            try {
                await this.createSchemas(tenantDataSource, schemaAdmin, schemaAuth, schemaUser);
                await this.createRbacTables(tenantDataSource, schemaUser);
                await this.insertDefaultRolesAndPermissions(tenantDataSource, schemaUser);
                if (adminUserData) {
                    await this.createAdminUser(tenantDataSource, schemaUser, adminUserData);
                    this.logger.log(`✅ Admin user created for tenant: ${adminUserData.email}`);
                }
                else {
                    this.logger.log(`ℹ️  Admin user not created - will be created via other APIs`);
                }
                this.logger.log(`✅ Tenant database ${dbName} initialized successfully`);
            }
            finally {
                await tenantDataSource.destroy();
            }
        }
        catch (error) {
            this.logger.error(`❌ Failed to initialize tenant database ${dbName}: ${error.message}`, error.stack);
            throw new Error(`Tenant database initialization failed: ${error.message}`);
        }
    }
    async createSchemas(dataSource, schemaAdmin, schemaAuth, schemaUser) {
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAdmin}`);
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAuth}`);
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaUser}"`);
        this.logger.log(`✅ Schemas created: ${schemaAdmin}, ${schemaAuth}, ${schemaUser}`);
    }
    async createRbacTables(dataSource, schema) {
        try {
            await dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_roles" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."roles" CASCADE;`);
        await dataSource.query(`
            CREATE TABLE "${schema}"."roles"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        await dataSource.query(`
            ALTER TABLE "${schema}"."roles" 
            DROP CONSTRAINT IF EXISTS roles_name_not_null;
        `);
        await dataSource.query(`
            ALTER TABLE "${schema}"."roles" 
            ADD CONSTRAINT roles_name_not_null CHECK (name IS NOT NULL);
        `);
        try {
            const tableExists = await dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [schema]);
            if (tableExists[0]?.exists) {
                await dataSource.query(`
                    DELETE FROM "${schema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = '';
                `);
                this.logger.log(`🧹 Cleaned up invalid permissions from ${schema}.permissions`);
            }
        }
        catch (e) {
        }
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."user_permissions" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."role_permissions" CASCADE;`);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."permissions" CASCADE;`);
        await dataSource.query(`
            CREATE TABLE "${schema}"."permissions"
            (
                "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "name"        VARCHAR(255) NOT NULL UNIQUE,
                "description" TEXT
            );
        `);
        try {
            await dataSource.query(`
                ALTER TABLE "${schema}"."permissions" 
                ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
            `);
        }
        catch (e) {
            if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                throw e;
            }
            this.logger.log(`ℹ️  Constraint already exists, skipping`);
        }
        await dataSource.query(`
            CREATE TABLE "${schema}"."role_permissions"
            (
                role_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        await dataSource.query(`
            CREATE TABLE IF NOT EXISTS "${schema}"."users"
            (
                id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                first_name         VARCHAR(255),
                middle_name        VARCHAR(255),
                last_name          VARCHAR(255),
                full_name          VARCHAR(255) NOT NULL,
                password           VARCHAR(255),
                mobile_number      VARCHAR(50)  NOT NULL UNIQUE,
                user_name          VARCHAR(100) NOT NULL UNIQUE,
                email              VARCHAR(255) NOT NULL UNIQUE,
                is_active          BOOLEAN          DEFAULT true,
                is_deleted         BOOLEAN          DEFAULT false,
                is_first_login     BOOLEAN          DEFAULT true,
                password_changed_at TIMESTAMP,
                oauth_provider     VARCHAR(50),
                oauth_id           VARCHAR(255)
            );
        `);
        await dataSource.query(`
            CREATE TABLE "${schema}"."user_permissions"
            (
                user_id       UUID NOT NULL,
                permission_id UUID NOT NULL,
                PRIMARY KEY (user_id, permission_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE
            );
        `);
        await dataSource.query(`
            CREATE TABLE "${schema}"."user_roles"
            (
                user_id UUID NOT NULL,
                role_id UUID NOT NULL,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES "${schema}"."users" (id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES "${schema}"."roles" (id) ON DELETE CASCADE
            );
        `);
        await dataSource.query(`DROP TABLE IF EXISTS "${schema}"."endpoint_permissions" CASCADE;`);
        await dataSource.query(`
            CREATE TABLE "${schema}"."endpoint_permissions"
            (
                id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                method        VARCHAR(10) NOT NULL,
                endpoint      VARCHAR(500) NOT NULL,
                controller    VARCHAR(255) NOT NULL,
                action        VARCHAR(255) NOT NULL,
                permission_id UUID NOT NULL,
                description   TEXT,
                is_active     BOOLEAN DEFAULT true,
                created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (permission_id) REFERENCES "${schema}"."permissions" (id) ON DELETE CASCADE,
                UNIQUE(method, endpoint, controller, action)
            );
        `);
        this.logger.log(`✅ RBAC tables created in schema: ${schema}`);
    }
    async insertDefaultRolesAndPermissions(dataSource, schema) {
        try {
            await dataSource.query(`DELETE FROM "${schema}"."roles" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('ADMIN', 'Administrator role with full access to tenant resources')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('STAFF', 'Staff role for regular employees with limited access')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);
        await dataSource.query(`
            INSERT INTO "${schema}"."roles" ("name", "description")
            VALUES ('BUYER', 'Buyer/Customer role for event attendees and purchasers')
            ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
        `);
        try {
            await dataSource.query(`DELETE FROM "${schema}"."permissions" WHERE name IS NULL;`);
        }
        catch (e) {
        }
        const permissions = [
            { name: 'CREATE', description: 'Permission to create resources' },
            { name: 'READ', description: 'Permission to read resources' },
            { name: 'UPDATE', description: 'Permission to update resources' },
            { name: 'DELETE', description: 'Permission to delete resources' },
            { name: 'MANAGE_USERS', description: 'Permission to manage users' },
            { name: 'MANAGE_ROLES', description: 'Permission to manage roles and permissions' },
            { name: 'MANAGE_PERMISSIONS', description: 'Permission to manage permissions' },
            { name: 'VIEW_USERS', description: 'Permission to view users' },
            { name: 'VIEW_ROLES', description: 'Permission to view roles and permissions' },
            { name: 'ALL', description: 'Full access to all operations' },
        ];
        for (const perm of permissions) {
            if (!perm.name || typeof perm.name !== 'string' || perm.name.trim() === '') {
                this.logger.error(`❌ Skipping permission with invalid name: ${JSON.stringify(perm)}`);
                continue;
            }
            const trimmedName = perm.name.trim();
            await dataSource.query(`
                INSERT INTO "${schema}"."permissions" ("name", "description")
                VALUES ($1, $2)
                ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;
            `, [trimmedName, perm.description || null]);
            this.logger.debug(`✅ Inserted/updated permission: ${trimmedName}`);
        }
        await dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'ADMIN'
              AND p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);
        await dataSource.query(`
            INSERT INTO "${schema}"."role_permissions" ("role_id", "permission_id")
            SELECT r.id, p.id
            FROM "${schema}"."roles" r,
                 "${schema}"."permissions" p
            WHERE r.name = 'STAFF'
              AND p.name IN ('READ', 'VIEW_USERS', 'VIEW_ROLES')
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."role_permissions"
                  WHERE role_id = r.id AND permission_id = p.id
              );
        `);
        this.logger.log(`✅ Default roles and permissions inserted in schema: ${schema}`);
    }
    async createAdminUser(dataSource, schema, adminUserData) {
        const hashedPassword = await bcrypt.hash(adminUserData.password, 10);
        const userResult = await dataSource.query(`
            INSERT INTO "${schema}"."users" 
            (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted, is_first_login, theme)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false, true, 'light')
            RETURNING id
        `, [
            adminUserData.firstName,
            adminUserData.middleName || null,
            adminUserData.lastName,
            adminUserData.fullName,
            adminUserData.mobileNumber,
            adminUserData.userName,
            adminUserData.email,
            hashedPassword,
        ]);
        const userId = userResult[0].id;
        await dataSource.query(`
            INSERT INTO "${schema}"."user_roles" ("user_id", "role_id")
            SELECT $1, r.id
            FROM "${schema}"."roles" r
            WHERE r.name = 'ADMIN'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_roles"
                  WHERE user_id = $1 AND role_id = r.id
              );
        `, [userId]);
        await dataSource.query(`
            INSERT INTO "${schema}"."user_permissions" ("user_id", "permission_id")
            SELECT $1, p.id
            FROM "${schema}"."permissions" p
            WHERE p.name = 'ALL'
              AND NOT EXISTS (
                  SELECT 1
                  FROM "${schema}"."user_permissions"
                  WHERE user_id = $1 AND permission_id = p.id
              );
        `, [userId]);
        this.logger.log(`✅ Admin user created: ${adminUserData.email}`);
    }
};
exports.TenantDatabaseInitService = TenantDatabaseInitService;
exports.TenantDatabaseInitService = TenantDatabaseInitService = TenantDatabaseInitService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], TenantDatabaseInitService);


/***/ }),

/***/ "./apps/admin-service/src/services/tenant-init.service.ts":
/*!****************************************************************!*\
  !*** ./apps/admin-service/src/services/tenant-init.service.ts ***!
  \****************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TenantInitService_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantInitService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const tenant_entity_1 = __webpack_require__(/*! ../entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
let TenantInitService = TenantInitService_1 = class TenantInitService {
    dataSource;
    configService;
    logger = new common_1.Logger(TenantInitService_1.name);
    constructor(dataSource, configService) {
        this.dataSource = dataSource;
        this.configService = configService;
    }
    async ensureDefaultTenant() {
        try {
            const defaultDbName = this.configService.get('DEFAULT_TENANT_DB_NAME') || 'eventra_main';
            const tenantRepository = this.dataSource.getRepository(tenant_entity_1.Tenant);
            const existingTenant = await tenantRepository.findOne({
                where: { dbName: defaultDbName },
            });
            if (existingTenant) {
                this.logger.log(`ℹ️  Default tenant already exists: ${defaultDbName}`);
                return;
            }
            const tenant = tenantRepository.create({
                name: 'Super Admin',
                subDomain: 'admin',
                dbName: defaultDbName,
                dbUsername: this.configService.get('DB_USERNAME') || 'postgres',
                dbPassword: this.configService.get('DB_PASSWORD') || 'abcd1234',
                schemas: 'admin,users,auth',
                status: tenant_entity_1.TenantStatus.ACTIVE,
                gender: tenant_entity_1.Gender.PREFER_NOT_TO_SAY,
                createdBy: 'system',
            });
            await tenantRepository.save(tenant);
            this.logger.log(`✅ Default tenant created: ${tenant.dbName}`);
        }
        catch (error) {
            this.logger.error(`❌ Failed to create default tenant: ${error.message}`, error.stack);
            throw new Error(`Default tenant creation failed: ${error.message}`);
        }
    }
};
exports.TenantInitService = TenantInitService;
exports.TenantInitService = TenantInitService = TenantInitService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_1.DataSource !== "undefined" && typeorm_1.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
], TenantInitService);


/***/ }),

/***/ "./apps/admin-service/src/services/tenant.service.ts":
/*!***********************************************************!*\
  !*** ./apps/admin-service/src/services/tenant.service.ts ***!
  \***********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TenantService_1;
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const pg_1 = __webpack_require__(/*! pg */ "pg");
const tenant_entity_1 = __webpack_require__(/*! ../entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const tenant_database_init_service_1 = __webpack_require__(/*! ./tenant-database-init.service */ "./apps/admin-service/src/services/tenant-database-init.service.ts");
const email_service_1 = __webpack_require__(/*! @app/commons/services/email.service */ "./libs/commons/src/services/email.service.ts");
const file_upload_service_1 = __webpack_require__(/*! ./file-upload.service */ "./apps/admin-service/src/services/file-upload.service.ts");
let TenantService = TenantService_1 = class TenantService {
    tenantRepository;
    configService;
    tenantDatabaseInitService;
    emailService;
    fileUploadService;
    logger = new common_1.Logger(TenantService_1.name);
    constructor(tenantRepository, configService, tenantDatabaseInitService, emailService, fileUploadService) {
        this.tenantRepository = tenantRepository;
        this.configService = configService;
        this.tenantDatabaseInitService = tenantDatabaseInitService;
        this.emailService = emailService;
        this.fileUploadService = fileUploadService;
    }
    async create(createTenantDto, files, createdBy) {
        let dbName = '';
        try {
            const existingTenantBySubdomain = await this.tenantRepository.findOne({
                where: { subDomain: createTenantDto.subDomain },
            });
            if (existingTenantBySubdomain) {
                throw new common_1.BadRequestException(`Tenant with subdomain "${createTenantDto.subDomain}" already exists`);
            }
            const existingTenantByName = await this.tenantRepository.findOne({
                where: { name: createTenantDto.name },
            });
            if (existingTenantByName) {
                throw new common_1.BadRequestException(`Tenant with name "${createTenantDto.name}" already exists`);
            }
            if (createTenantDto.customDomain) {
                const existingTenantByDomain = await this.tenantRepository.findOne({
                    where: { customDomain: createTenantDto.customDomain },
                });
                if (existingTenantByDomain) {
                    throw new common_1.BadRequestException(`Tenant with custom domain "${createTenantDto.customDomain}" already exists`);
                }
            }
            const sanitizedName = createTenantDto.name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '_')
                .replace(/_+/g, '_')
                .replace(/^_|_$/g, '');
            dbName = createTenantDto.dbName || `${sanitizedName}_database`;
            const existingTenantByDbName = await this.tenantRepository.findOne({
                where: { dbName },
            });
            if (existingTenantByDbName) {
                throw new common_1.BadRequestException(`Database "${dbName}" is already in use by tenant "${existingTenantByDbName.name}"`);
            }
            const dbExists = await this.checkDatabaseExists(dbName);
            if (dbExists) {
                dbName = `${sanitizedName}_database_${Date.now()}`;
                this.logger.warn(`⚠️  Database "${sanitizedName}_database" exists but is orphaned. Using "${dbName}" instead.`);
                const existingTenantByNewDbName = await this.tenantRepository.findOne({
                    where: { dbName },
                });
                if (existingTenantByNewDbName) {
                    dbName = `${sanitizedName}_database_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
                }
            }
            const masterDbUsername = this.configService.get('DB_USERNAME') || 'postgres';
            const masterDbPassword = this.configService.get('DB_PASSWORD') || 'abcd1234';
            const dbUsername = createTenantDto.dbUsername || masterDbUsername;
            const dbPassword = createTenantDto.dbPassword || masterDbPassword;
            if (createTenantDto.dbUsername && createTenantDto.dbPassword) {
                await this.createTenantDatabase(dbName, dbUsername, dbPassword);
            }
            else {
                await this.createTenantDatabaseOnly(dbName);
            }
            let logoFileInfo = null;
            let bannerFileInfo = null;
            let faviconFileInfo = null;
            if (files) {
                if (files.logo && files.logo.length > 0) {
                    logoFileInfo = await this.fileUploadService.saveFile(files.logo[0], 'logos');
                }
                if (files.banner && files.banner.length > 0) {
                    bannerFileInfo = await this.fileUploadService.saveFile(files.banner[0], 'banners');
                }
                if (files.favicon && files.favicon.length > 0) {
                    faviconFileInfo = await this.fileUploadService.saveFile(files.favicon[0], 'favicons');
                }
            }
            const tenantData = {
                name: createTenantDto.name,
                subDomain: createTenantDto.subDomain,
                customDomain: createTenantDto.customDomain,
                dbName,
                dbUsername,
                dbPassword,
                schemas: 'admin,users,auth',
                contactEmail: createTenantDto.email || createTenantDto.contactEmail,
                contactPhone: createTenantDto.contactPhone,
                address: createTenantDto.address,
                city: createTenantDto.city,
                state: createTenantDto.state,
                country: createTenantDto.country,
                postalCode: createTenantDto.postalCode,
                companyName: createTenantDto.companyName,
                registrationNumber: createTenantDto.registrationNumber,
                taxId: createTenantDto.taxId,
                website: createTenantDto.website,
                industry: createTenantDto.industry,
                timezone: createTenantDto.timezone || 'UTC',
                locale: createTenantDto.locale || 'en',
                currency: createTenantDto.currency || 'USD',
                dateFormat: createTenantDto.dateFormat || 'MM/DD/YYYY',
                timeFormat: createTenantDto.timeFormat || 'HH:mm',
                subscriptionPlan: createTenantDto.subscriptionPlan || tenant_entity_1.SubscriptionPlan.FREE,
                billingEmail: createTenantDto.billingEmail,
                subscriptionStartDate: createTenantDto.subscriptionStartDate ? new Date(createTenantDto.subscriptionStartDate) : undefined,
                subscriptionEndDate: createTenantDto.subscriptionEndDate ? new Date(createTenantDto.subscriptionEndDate) : undefined,
                trialEndDate: createTenantDto.trialEndDate ? new Date(createTenantDto.trialEndDate) : undefined,
                maxUsers: createTenantDto.maxUsers || 10,
                maxEvents: createTenantDto.maxEvents || 100,
                maxStorageBytes: createTenantDto.maxStorageBytes || 1073741824,
                maxAttendeesPerEvent: createTenantDto.maxAttendeesPerEvent || 1000,
                logoUrl: logoFileInfo ? (this.fileUploadService.getFileUrl(logoFileInfo.path) || undefined) : createTenantDto.logoUrl,
                logoFilename: logoFileInfo?.filename,
                logoOriginalName: logoFileInfo?.originalName,
                bannerUrl: bannerFileInfo ? (this.fileUploadService.getFileUrl(bannerFileInfo.path) || undefined) : createTenantDto.bannerUrl,
                bannerFilename: bannerFileInfo?.filename,
                bannerOriginalName: bannerFileInfo?.originalName,
                faviconUrl: faviconFileInfo ? (this.fileUploadService.getFileUrl(faviconFileInfo.path) || undefined) : createTenantDto.faviconUrl,
                faviconFilename: faviconFileInfo?.filename,
                faviconOriginalName: faviconFileInfo?.originalName,
                primaryColor: createTenantDto.primaryColor,
                secondaryColor: createTenantDto.secondaryColor,
                phoneCountryCode: createTenantDto.phoneCountryCode,
                nationalIdNumber: createTenantDto.nationalIdNumber,
                gender: createTenantDto.gender,
                monthlyPaymentStatus: createTenantDto.monthlyPaymentStatus || tenant_entity_1.MonthlyPaymentStatus.UNPAID,
                dbSmtp: createTenantDto.dbSmtp,
                aboutPage: createTenantDto.aboutPage,
                privacyPolicies: createTenantDto.privacyPolicies,
                faqs: createTenantDto.faqs,
                termsAndConditions: createTenantDto.termsAndConditions,
                socialFacebook: createTenantDto.socialFacebook,
                socialTwitter: createTenantDto.socialTwitter,
                socialInstagram: createTenantDto.socialInstagram,
                socialYoutube: createTenantDto.socialYoutube,
                enabledFeatures: createTenantDto.enabledFeatures,
                settings: createTenantDto.settings,
                notes: createTenantDto.notes,
                tags: createTenantDto.tags,
                status: createTenantDto.status ? (createTenantDto.status === 'ACTIVE' ? tenant_entity_1.TenantStatus.ACTIVE : tenant_entity_1.TenantStatus.INACTIVE) : tenant_entity_1.TenantStatus.ACTIVE,
                createdBy,
            };
            const tenant = this.tenantRepository.create(tenantData);
            const savedTenant = await this.tenantRepository.save(tenant);
            this.logger.log(`✅ Tenant metadata saved: ${savedTenant.id}`);
            await this.tenantDatabaseInitService.initializeTenantDatabase(savedTenant.id, dbName, dbUsername, dbPassword, undefined);
            const { dbPassword: _, ...safeTenant } = savedTenant;
            return safeTenant;
        }
        catch (error) {
            this.logger.error(`❌ Failed to create tenant: ${error.message}`, error.stack);
            if (error.code === '23505') {
                const errorMessage = error.message || '';
                if (errorMessage.includes('sub_domain') || errorMessage.includes('subDomain')) {
                    throw new common_1.BadRequestException(`Tenant with subdomain "${createTenantDto.subDomain}" already exists`);
                }
                else if (errorMessage.includes('name')) {
                    throw new common_1.BadRequestException(`Tenant with name "${createTenantDto.name}" already exists`);
                }
                else if (errorMessage.includes('db_name') || errorMessage.includes('dbName')) {
                    throw new common_1.BadRequestException(`Database "${dbName}" is already in use by another tenant`);
                }
                else if (errorMessage.includes('custom_domain') || errorMessage.includes('customDomain')) {
                    throw new common_1.BadRequestException(`Tenant with custom domain "${createTenantDto.customDomain}" already exists`);
                }
                else {
                    throw new common_1.BadRequestException(`A tenant with the same information already exists. Please check subdomain, name, or database name.`);
                }
            }
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.BadRequestException(`Failed to create tenant: ${error.message}`);
        }
    }
    generateSecurePassword() {
        const length = 16;
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        return password;
    }
    mapStatusForDisplay(status) {
        switch (status) {
            case tenant_entity_1.TenantStatus.ACTIVE:
                return 'Active';
            case tenant_entity_1.TenantStatus.SUSPENDED:
            case tenant_entity_1.TenantStatus.INACTIVE:
                return 'Banned';
            case tenant_entity_1.TenantStatus.TRIAL:
                return 'Trial';
            default:
                return status;
        }
    }
    async findAll(queryDto, includeDeleted = false) {
        try {
            const { search, page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC', status, industry } = queryDto || {};
            const skip = (page - 1) * limit;
            const queryBuilder = this.tenantRepository.createQueryBuilder('tenant');
            if (!includeDeleted) {
                queryBuilder.where('tenant.isDeleted = :isDeleted', { isDeleted: false });
            }
            if (search) {
                queryBuilder.andWhere('(tenant.name ILIKE :search OR tenant.contactEmail ILIKE :search OR tenant.subDomain ILIKE :search)', { search: `%${search}%` });
            }
            if (status) {
                queryBuilder.andWhere('tenant.status = :status', { status });
            }
            if (industry) {
                queryBuilder.andWhere('tenant.industry = :industry', { industry });
            }
            const validSortFields = ['name', 'subDomain', 'status', 'createdAt', 'updatedAt'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`tenant.${sortField}`, sortOrder);
            const total = await queryBuilder.getCount();
            queryBuilder.skip(skip).take(limit);
            const tenants = await queryBuilder.getMany();
            const data = tenants.map(tenant => ({
                id: tenant.id,
                name: tenant.name,
                email: tenant.contactEmail || '',
                category: tenant.industry || 'Event Organizer/Host',
                subDomain: tenant.subDomain,
                status: this.mapStatusForDisplay(tenant.status),
                createdAt: tenant.createdAt,
                updatedAt: tenant.updatedAt,
            }));
            return {
                data,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            this.logger.error(`❌ Failed to retrieve tenants: ${error.message}`, error.stack);
            throw new common_1.BadRequestException(`Failed to retrieve tenants: ${error.message}`);
        }
    }
    async findOne(id, includeDeleted = false) {
        const where = { id };
        if (!includeDeleted) {
            where.isDeleted = false;
        }
        const tenant = await this.tenantRepository.findOne({ where });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        const fullPhoneNumber = tenant.phoneCountryCode
            ? `${tenant.phoneCountryCode} ${tenant.contactPhone || ''}`.trim()
            : tenant.contactPhone || '';
        const addressParts = [
            tenant.address,
            tenant.city,
            tenant.state,
            tenant.postalCode,
            tenant.country
        ].filter(Boolean);
        const fullAddress = addressParts.length > 0 ? addressParts.join(', ') : tenant.address || '';
        const profileStatus = this.mapStatusForDisplay(tenant.status);
        const numberOfEventsConducted = 0;
        const ticketsSold = 0;
        const paymentMethod = tenant.subscriptionPlan || 'Not Set';
        return {
            id: tenant.id,
            name: tenant.name,
            profilePicture: tenant.logoUrl || null,
            email: tenant.contactEmail || '',
            phoneNumber: fullPhoneNumber,
            address: fullAddress,
            profileStatus: profileStatus,
            numberOfEventsConducted: numberOfEventsConducted,
            ticketsSold: ticketsSold,
            paymentMethod: paymentMethod,
            subDomain: tenant.subDomain,
            customDomain: tenant.customDomain,
            industry: tenant.industry || 'Event Organizer/Host',
            companyName: tenant.companyName,
            website: tenant.website,
            registrationNumber: tenant.registrationNumber,
            taxId: tenant.taxId,
            nationalIdNumber: tenant.nationalIdNumber,
            gender: tenant.gender,
            monthlyPaymentStatus: tenant.monthlyPaymentStatus,
            subscriptionPlan: tenant.subscriptionPlan,
            subscriptionStartDate: tenant.subscriptionStartDate,
            subscriptionEndDate: tenant.subscriptionEndDate,
            trialEndDate: tenant.trialEndDate,
            billingEmail: tenant.billingEmail,
            timezone: tenant.timezone,
            locale: tenant.locale,
            currency: tenant.currency,
            dateFormat: tenant.dateFormat,
            timeFormat: tenant.timeFormat,
            logoUrl: tenant.logoUrl,
            bannerUrl: tenant.bannerUrl,
            primaryColor: tenant.primaryColor,
            secondaryColor: tenant.secondaryColor,
            faviconUrl: tenant.faviconUrl,
            maxUsers: tenant.maxUsers,
            maxEvents: tenant.maxEvents,
            maxStorageBytes: tenant.maxStorageBytes,
            maxAttendeesPerEvent: tenant.maxAttendeesPerEvent,
            aboutPage: tenant.aboutPage,
            privacyPolicies: tenant.privacyPolicies,
            faqs: tenant.faqs,
            termsAndConditions: tenant.termsAndConditions,
            socialFacebook: tenant.socialFacebook,
            socialTwitter: tenant.socialTwitter,
            socialInstagram: tenant.socialInstagram,
            socialYoutube: tenant.socialYoutube,
            notes: tenant.notes,
            tags: tenant.tags,
            enabledFeatures: tenant.enabledFeatures,
            settings: tenant.settings,
            createdAt: tenant.createdAt,
            updatedAt: tenant.updatedAt,
            createdBy: tenant.createdBy,
            updatedBy: tenant.updatedBy,
        };
    }
    async update(id, updateTenantDto, updatedBy) {
        const where = { id, isDeleted: false };
        const tenant = await this.tenantRepository.findOne({ where });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        Object.assign(tenant, updateTenantDto, { updatedBy });
        const updatedTenant = await this.tenantRepository.save(tenant);
        return this.findOne(id, false);
    }
    async remove(id, deletedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        tenant.isDeleted = true;
        tenant.status = tenant_entity_1.TenantStatus.INACTIVE;
        tenant.updatedBy = deletedBy;
        await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} marked as deleted (soft delete)`);
        return {
            message: `Tenant has been deleted successfully`,
            data: {
                id: tenant.id,
                name: tenant.name,
                isDeleted: true,
                status: 'INACTIVE',
            },
        };
    }
    async hardDelete(id) {
        const tenant = await this.tenantRepository.findOne({ where: { id } });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        const client = new pg_1.Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        await client.connect();
        await client.query(`DROP DATABASE IF EXISTS "${tenant.dbName}"`);
        await client.end();
        await this.tenantRepository.remove(tenant);
        this.logger.log(`✅ Tenant ${id} permanently deleted (hard delete)`);
    }
    async suspend(id, updatedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID ${id} not found`);
        }
        if (tenant.status === tenant_entity_1.TenantStatus.SUSPENDED) {
            throw new common_1.BadRequestException(`Tenant ${id} is already suspended`);
        }
        tenant.status = tenant_entity_1.TenantStatus.SUSPENDED;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} suspended successfully`);
        return this.findOne(id, false);
    }
    async inactivate(id, updatedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID ${id} not found`);
        }
        if (tenant.status === tenant_entity_1.TenantStatus.INACTIVE) {
            throw new common_1.BadRequestException(`Tenant ${id} is already inactive`);
        }
        tenant.status = tenant_entity_1.TenantStatus.INACTIVE;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} inactivated successfully`);
        return this.findOne(id, false);
    }
    async activate(id, updatedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID ${id} not found`);
        }
        if (tenant.isDeleted) {
            throw new common_1.BadRequestException('Cannot activate a deleted tenant. Restore first.');
        }
        if (tenant.status === tenant_entity_1.TenantStatus.ACTIVE) {
            throw new common_1.BadRequestException(`Tenant ${id} is already active`);
        }
        tenant.status = tenant_entity_1.TenantStatus.ACTIVE;
        tenant.updatedBy = updatedBy;
        await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} activated successfully`);
        return this.findOne(id, false);
    }
    async createTenantDatabase(dbName, dbUsername, dbPassword) {
        const client = new pg_1.Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        try {
            await client.connect();
            this.logger.log(`📌 Creating tenant database: ${dbName}`);
            const dbCheck = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
            if (dbCheck.rows.length > 0) {
                throw new common_1.BadRequestException(`Database "${dbName}" already exists`);
            }
            await client.query(`CREATE DATABASE "${dbName}"`);
            this.logger.log(`✅ Database "${dbName}" created`);
            const userCheck = await client.query(`SELECT 1 FROM pg_user WHERE usename = $1`, [dbUsername]);
            const escapedPassword = dbPassword.replace(/'/g, "''");
            if (userCheck.rows.length > 0) {
                this.logger.log(`ℹ️  User "${dbUsername}" already exists, updating password and granting privileges`);
                await client.query(`ALTER USER "${dbUsername}" WITH PASSWORD '${escapedPassword}'`);
                this.logger.log(`✅ Password updated for user "${dbUsername}"`);
            }
            else {
                await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD '${escapedPassword}'`);
                this.logger.log(`✅ User "${dbUsername}" created`);
            }
            await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUsername}"`);
            await client.end();
            const tenantClient = new pg_1.Client({
                host: this.configService.get('DB_HOST'),
                port: parseInt(this.configService.get('DB_PORT')),
                user: this.configService.get('DB_USERNAME'),
                password: this.configService.get('DB_PASSWORD'),
                database: dbName,
            });
            await tenantClient.connect();
            await tenantClient.query(`GRANT ALL ON SCHEMA public TO "${dbUsername}"`);
            await tenantClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO "${dbUsername}"`);
            await tenantClient.end();
            this.logger.log(`✅ Privileges granted to user "${dbUsername}"`);
        }
        catch (error) {
            await client.end().catch(() => { });
            this.logger.error(`❌ Failed to create tenant database: ${error.message}`);
            throw error;
        }
    }
    async checkDatabaseExists(dbName) {
        const client = new pg_1.Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        try {
            await client.connect();
            const result = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
            await client.end();
            return result.rows.length > 0;
        }
        catch (error) {
            await client.end().catch(() => { });
            return false;
        }
    }
    async createTenantDatabaseOnly(dbName) {
        const client = new pg_1.Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        try {
            await client.connect();
            this.logger.log(`📌 Creating tenant database (using master DB credentials): ${dbName}`);
            const dbCheck = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
            if (dbCheck.rows.length > 0) {
                throw new common_1.BadRequestException(`Database "${dbName}" already exists`);
            }
            await client.query(`CREATE DATABASE "${dbName}"`);
            this.logger.log(`✅ Database "${dbName}" created (using master DB credentials)`);
            await client.end();
        }
        catch (error) {
            this.logger.error(`❌ Failed to create tenant database: ${error.message}`);
            throw error;
        }
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = TenantService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof tenant_database_init_service_1.TenantDatabaseInitService !== "undefined" && tenant_database_init_service_1.TenantDatabaseInitService) === "function" ? _c : Object, typeof (_d = typeof email_service_1.EmailService !== "undefined" && email_service_1.EmailService) === "function" ? _d : Object, typeof (_e = typeof file_upload_service_1.FileUploadService !== "undefined" && file_upload_service_1.FileUploadService) === "function" ? _e : Object])
], TenantService);


/***/ }),

/***/ "./apps/admin-service/src/tenant-service.module.ts":
/*!*********************************************************!*\
  !*** ./apps/admin-service/src/tenant-service.module.ts ***!
  \*********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantServiceModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const tenant_controller_1 = __webpack_require__(/*! ./controllers/tenant.controller */ "./apps/admin-service/src/controllers/tenant.controller.ts");
const tenant_entity_1 = __webpack_require__(/*! ./entities/tenant.entity */ "./apps/admin-service/src/entities/tenant.entity.ts");
const tenant_service_1 = __webpack_require__(/*! ./services/tenant.service */ "./apps/admin-service/src/services/tenant.service.ts");
const tenant_connection_service_1 = __webpack_require__(/*! ./services/tenant-connection.service */ "./apps/admin-service/src/services/tenant-connection.service.ts");
const rbac_service_1 = __webpack_require__(/*! ./services/rbac.service */ "./apps/admin-service/src/services/rbac.service.ts");
const super_admin_service_1 = __webpack_require__(/*! ./services/super-admin.service */ "./apps/admin-service/src/services/super-admin.service.ts");
const tenant_init_service_1 = __webpack_require__(/*! ./services/tenant-init.service */ "./apps/admin-service/src/services/tenant-init.service.ts");
const tenant_database_init_service_1 = __webpack_require__(/*! ./services/tenant-database-init.service */ "./apps/admin-service/src/services/tenant-database-init.service.ts");
const commons_1 = __webpack_require__(/*! @app/commons */ "./libs/commons/src/index.ts");
const super_admin_guard_1 = __webpack_require__(/*! ./guard/super-admin.guard */ "./apps/admin-service/src/guard/super-admin.guard.ts");
const file_upload_service_1 = __webpack_require__(/*! ./services/file-upload.service */ "./apps/admin-service/src/services/file-upload.service.ts");
let TenantServiceModule = class TenantServiceModule {
};
exports.TenantServiceModule = TenantServiceModule;
exports.TenantServiceModule = TenantServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([tenant_entity_1.Tenant]),
            commons_1.CommonsModule,
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    secret: config.get('JWT_SECRET') || 'your-secret-key',
                    signOptions: { expiresIn: (config.get('JWT_EXPIRES_IN') || '1h') },
                }),
            }),
        ],
        controllers: [tenant_controller_1.TenantController],
        providers: [
            tenant_service_1.TenantService,
            tenant_connection_service_1.TenantConnectionService,
            rbac_service_1.RbacService,
            super_admin_service_1.SuperAdminService,
            tenant_init_service_1.TenantInitService,
            tenant_database_init_service_1.TenantDatabaseInitService,
            super_admin_guard_1.SuperAdminGuard,
            file_upload_service_1.FileUploadService,
        ],
        exports: [
            tenant_service_1.TenantService,
            tenant_connection_service_1.TenantConnectionService,
            rbac_service_1.RbacService,
            super_admin_service_1.SuperAdminService,
            tenant_init_service_1.TenantInitService,
            tenant_database_init_service_1.TenantDatabaseInitService,
        ],
    })
], TenantServiceModule);


/***/ }),

/***/ "./libs/commons/src/commons.module.ts":
/*!********************************************!*\
  !*** ./libs/commons/src/commons.module.ts ***!
  \********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const commons_service_1 = __webpack_require__(/*! ./commons.service */ "./libs/commons/src/commons.service.ts");
const email_service_1 = __webpack_require__(/*! ./services/email.service */ "./libs/commons/src/services/email.service.ts");
let CommonsModule = class CommonsModule {
};
exports.CommonsModule = CommonsModule;
exports.CommonsModule = CommonsModule = __decorate([
    (0, common_1.Module)({
        providers: [commons_service_1.CommonsService, email_service_1.EmailService],
        exports: [commons_service_1.CommonsService, email_service_1.EmailService],
    })
], CommonsModule);


/***/ }),

/***/ "./libs/commons/src/commons.service.ts":
/*!*********************************************!*\
  !*** ./libs/commons/src/commons.service.ts ***!
  \*********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
let CommonsService = class CommonsService {
};
exports.CommonsService = CommonsService;
exports.CommonsService = CommonsService = __decorate([
    (0, common_1.Injectable)()
], CommonsService);


/***/ }),

/***/ "./libs/commons/src/decorators/guard.decorator.ts":
/*!********************************************************!*\
  !*** ./libs/commons/src/decorators/guard.decorator.ts ***!
  \********************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Public = exports.IS_PUBLIC_KEY = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
exports.IS_PUBLIC_KEY = 'isPublic';
const Public = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.Public = Public;


/***/ }),

/***/ "./libs/commons/src/decorators/permission.decorator.ts":
/*!*************************************************************!*\
  !*** ./libs/commons/src/decorators/permission.decorator.ts ***!
  \*************************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RequireAnyPermission = exports.RequirePermission = exports.REQUIRE_PERMISSION_KEY = exports.PERMISSIONS_KEY = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
exports.PERMISSIONS_KEY = 'permissions';
exports.REQUIRE_PERMISSION_KEY = 'requirePermission';
const RequirePermission = (permissionName) => (0, common_1.SetMetadata)(exports.REQUIRE_PERMISSION_KEY, permissionName);
exports.RequirePermission = RequirePermission;
const RequireAnyPermission = (...permissionNames) => (0, common_1.SetMetadata)(exports.PERMISSIONS_KEY, permissionNames);
exports.RequireAnyPermission = RequireAnyPermission;


/***/ }),

/***/ "./libs/commons/src/decorators/tenant.decorator.ts":
/*!*********************************************************!*\
  !*** ./libs/commons/src/decorators/tenant.decorator.ts ***!
  \*********************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
exports.Tenant = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'];
    if (!tenantId)
        throw new common_1.BadRequestException('Missing X-Tenant-ID header');
    return tenantId;
});


/***/ }),

/***/ "./libs/commons/src/guard/jwt.auth.guard.ts":
/*!**************************************************!*\
  !*** ./libs/commons/src/guard/jwt.auth.guard.ts ***!
  \**************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.JwtAuthGuard = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const guard_decorator_1 = __webpack_require__(/*! @app/commons/decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts");
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
let JwtAuthGuard = class JwtAuthGuard {
    jwtService;
    configService;
    reflector;
    tenantConnectionFactory;
    mainDataSource;
    constructor(jwtService, configService, reflector, tenantConnectionFactory, mainDataSource) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.reflector = reflector;
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.mainDataSource = mainDataSource;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        let tenantId = request.headers['x-tenant-id'];
        if (!tenantId) {
            tenantId = this.configService.get('SUPER_ADMIN_TENANT_ID') ||
                '9923a60e-1049-412c-a67c-386157b63ed8';
        }
        request.tenantId = tenantId;
        const isPublic = this.reflector.getAllAndOverride(guard_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        const authHeader = request.headers['authorization'];
        if (!authHeader)
            throw new common_1.UnauthorizedException('Missing Authorization header');
        const [, token] = authHeader.split(' ');
        if (!token)
            throw new common_1.UnauthorizedException('Invalid token format');
        try {
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET'),
            });
            if (this.tenantConnectionFactory || (this.mainDataSource && this.mainDataSource.isInitialized)) {
                const isTokenValid = await this.validateTokenInDatabase(tenantId, token, payload.userId || payload.sub);
                if (!isTokenValid) {
                    throw new common_1.UnauthorizedException('Session has been revoked. Please login again.');
                }
            }
            request.user = payload;
            return true;
        }
        catch (err) {
            if (err instanceof common_1.UnauthorizedException) {
                throw err;
            }
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
    async validateTokenInDatabase(tenantId, token, userId) {
        try {
            let dataSource;
            const authSchema = this.configService.get('DB_SCHEMA_AUTH') || 'auth';
            if (this.tenantConnectionFactory) {
                dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            }
            else if (this.mainDataSource && this.mainDataSource.isInitialized) {
                dataSource = this.mainDataSource;
            }
            else {
                console.warn('No database connection available for token validation');
                return true;
            }
            const result = await dataSource.query(`SELECT id, is_active, is_revoked, is_expired, expires_at 
                 FROM "${authSchema}"."auth_tokens" 
                 WHERE token = $1 AND user_id = $2 
                 LIMIT 1`, [token, userId]);
            if (!result || result.length === 0) {
                console.warn(`Token not found in database for user ${userId}`);
                return true;
            }
            const tokenRecord = result[0];
            if (!tokenRecord.is_active || tokenRecord.is_revoked || tokenRecord.is_expired) {
                return false;
            }
            if (tokenRecord.expires_at && new Date(tokenRecord.expires_at) < new Date()) {
                return false;
            }
            return true;
        }
        catch (error) {
            console.error(`Token validation error: ${error.message}`);
            return true;
        }
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Optional)()),
    __param(3, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __param(4, (0, common_1.Optional)()),
    __param(4, (0, common_1.Inject)(typeorm_1.DataSource)),
    __metadata("design:paramtypes", [typeof (_a = typeof jwt_1.JwtService !== "undefined" && jwt_1.JwtService) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof core_1.Reflector !== "undefined" && core_1.Reflector) === "function" ? _c : Object, Function, typeof (_d = typeof typeorm_1.DataSource !== "undefined" && typeorm_1.DataSource) === "function" ? _d : Object])
], JwtAuthGuard);


/***/ }),

/***/ "./libs/commons/src/index.ts":
/*!***********************************!*\
  !*** ./libs/commons/src/index.ts ***!
  \***********************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
__exportStar(__webpack_require__(/*! ./commons.module */ "./libs/commons/src/commons.module.ts"), exports);
__exportStar(__webpack_require__(/*! ./commons.service */ "./libs/commons/src/commons.service.ts"), exports);
__exportStar(__webpack_require__(/*! ./decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts"), exports);
__exportStar(__webpack_require__(/*! ./decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts"), exports);
__exportStar(__webpack_require__(/*! ./decorators/tenant.decorator */ "./libs/commons/src/decorators/tenant.decorator.ts"), exports);
__exportStar(__webpack_require__(/*! ./guard/jwt.auth.guard */ "./libs/commons/src/guard/jwt.auth.guard.ts"), exports);
__exportStar(__webpack_require__(/*! ./middleware/tenant.middleware */ "./libs/commons/src/middleware/tenant.middleware.ts"), exports);
__exportStar(__webpack_require__(/*! ./services/email.service */ "./libs/commons/src/services/email.service.ts"), exports);


/***/ }),

/***/ "./libs/commons/src/middleware/tenant.middleware.ts":
/*!**********************************************************!*\
  !*** ./libs/commons/src/middleware/tenant.middleware.ts ***!
  \**********************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantMiddleware = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
let TenantMiddleware = class TenantMiddleware {
    configService;
    superAdminTenantId;
    constructor(configService) {
        this.configService = configService;
        this.superAdminTenantId = this.configService.get('SUPER_ADMIN_TENANT_ID') ||
            this.configService.get('superAdminTenantId') ||
            '9923a60e-1049-412c-a67c-386157b63ed8';
    }
    use(req, res, next) {
        let tenantId = req.headers['x-tenant-id'];
        if (!tenantId) {
            tenantId = this.superAdminTenantId;
        }
        req.tenantId = tenantId;
        next();
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], TenantMiddleware);


/***/ }),

/***/ "./libs/commons/src/services/email.service.ts":
/*!****************************************************!*\
  !*** ./libs/commons/src/services/email.service.ts ***!
  \****************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.EmailService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async sendTenantCreationEmail(adminEmail, adminName, tenantName, subDomain, loginUrl) {
        try {
            const emailContent = this.getTenantCreationEmailTemplate(adminName, tenantName, subDomain, loginUrl);
            this.logger.log(`📧 Sending tenant creation email to: ${adminEmail}`);
            this.logger.debug(`Email content: ${JSON.stringify(emailContent, null, 2)}`);
            console.log('\n=== EMAIL NOTIFICATION ===');
            console.log(`To: ${adminEmail}`);
            console.log(`Subject: ${emailContent.subject}`);
            console.log(`Body:\n${emailContent.text}`);
            console.log('========================\n');
        }
        catch (error) {
            this.logger.error(`Failed to send tenant creation email: ${error.message}`, error.stack);
        }
    }
    async sendPasswordResetEmail(email, resetToken, resetUrl) {
        try {
            const emailContent = this.getPasswordResetEmailTemplate(resetToken, resetUrl);
            this.logger.log(`📧 Sending password reset email to: ${email}`);
            console.log('\n=== PASSWORD RESET EMAIL ===');
            console.log(`To: ${email}`);
            console.log(`Subject: ${emailContent.subject}`);
            console.log(`Body:\n${emailContent.text}`);
            console.log('============================\n');
        }
        catch (error) {
            this.logger.error(`Failed to send password reset email: ${error.message}`, error.stack);
        }
    }
    getTenantCreationEmailTemplate(adminName, tenantName, subDomain, loginUrl) {
        const subject = `Welcome to ${tenantName} - Your Tenant Account is Ready!`;
        const text = `
Hello ${adminName},

Your tenant account "${tenantName}" has been successfully created!

Tenant Details:
- Tenant Name: ${tenantName}
- Subdomain: ${subDomain}
- Login URL: ${loginUrl}

IMPORTANT: On your first login, you will be required to change your password for security purposes.

To get started:
1. Visit ${loginUrl}
2. Log in with your admin credentials
3. Change your password when prompted
4. Start managing your events!

If you have any questions, please contact support.

Best regards,
Event Core Team
        `.trim();
        const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to ${tenantName}!</h1>
        </div>
        <div class="content">
            <p>Hello ${adminName},</p>
            <p>Your tenant account <strong>"${tenantName}"</strong> has been successfully created!</p>
            
            <h3>Tenant Details:</h3>
            <ul>
                <li><strong>Tenant Name:</strong> ${tenantName}</li>
                <li><strong>Subdomain:</strong> ${subDomain}</li>
                <li><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></li>
            </ul>
            
            <p><strong>IMPORTANT:</strong> On your first login, you will be required to change your password for security purposes.</p>
            
            <a href="${loginUrl}" class="button">Get Started</a>
            
            <p>If you have any questions, please contact support.</p>
        </div>
        <div class="footer">
            <p>Best regards,<br>Event Core Team</p>
        </div>
    </div>
</body>
</html>
        `.trim();
        return { subject, text, html };
    }
    getPasswordResetEmailTemplate(resetToken, resetUrl) {
        const subject = 'Password Reset Request';
        const text = `
You have requested to reset your password.

Reset Token: ${resetToken}
Reset URL: ${resetUrl}

Click the link above or use the token to reset your password.

If you did not request this, please ignore this email.

This token will expire in 1 hour.
        `.trim();
        const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <p>You have requested to reset your password.</p>
        <a href="${resetUrl}" class="button">Reset Password</a>
        <p>Or use this token: <code>${resetToken}</code></p>
        <p><small>This token will expire in 1 hour.</small></p>
    </div>
</body>
</html>
        `.trim();
        return { subject, text, html };
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], EmailService);


/***/ }),

/***/ "@nestjs/common":
/*!*********************************!*\
  !*** external "@nestjs/common" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@nestjs/common");

/***/ }),

/***/ "@nestjs/config":
/*!*********************************!*\
  !*** external "@nestjs/config" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@nestjs/config");

/***/ }),

/***/ "@nestjs/core":
/*!*******************************!*\
  !*** external "@nestjs/core" ***!
  \*******************************/
/***/ ((module) => {

module.exports = require("@nestjs/core");

/***/ }),

/***/ "@nestjs/jwt":
/*!******************************!*\
  !*** external "@nestjs/jwt" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("@nestjs/jwt");

/***/ }),

/***/ "@nestjs/mapped-types":
/*!***************************************!*\
  !*** external "@nestjs/mapped-types" ***!
  \***************************************/
/***/ ((module) => {

module.exports = require("@nestjs/mapped-types");

/***/ }),

/***/ "@nestjs/platform-express":
/*!*******************************************!*\
  !*** external "@nestjs/platform-express" ***!
  \*******************************************/
/***/ ((module) => {

module.exports = require("@nestjs/platform-express");

/***/ }),

/***/ "@nestjs/swagger":
/*!**********************************!*\
  !*** external "@nestjs/swagger" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("@nestjs/swagger");

/***/ }),

/***/ "@nestjs/typeorm":
/*!**********************************!*\
  !*** external "@nestjs/typeorm" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("@nestjs/typeorm");

/***/ }),

/***/ "bcrypt":
/*!*************************!*\
  !*** external "bcrypt" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("bcrypt");

/***/ }),

/***/ "body-parser":
/*!******************************!*\
  !*** external "body-parser" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("body-parser");

/***/ }),

/***/ "class-transformer":
/*!************************************!*\
  !*** external "class-transformer" ***!
  \************************************/
/***/ ((module) => {

module.exports = require("class-transformer");

/***/ }),

/***/ "class-validator":
/*!**********************************!*\
  !*** external "class-validator" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("class-validator");

/***/ }),

/***/ "fs":
/*!*********************!*\
  !*** external "fs" ***!
  \*********************/
/***/ ((module) => {

module.exports = require("fs");

/***/ }),

/***/ "path":
/*!***********************!*\
  !*** external "path" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("path");

/***/ }),

/***/ "pg":
/*!*********************!*\
  !*** external "pg" ***!
  \*********************/
/***/ ((module) => {

module.exports = require("pg");

/***/ }),

/***/ "rxjs/operators":
/*!*********************************!*\
  !*** external "rxjs/operators" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("rxjs/operators");

/***/ }),

/***/ "typeorm":
/*!**************************!*\
  !*** external "typeorm" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("typeorm");

/***/ }),

/***/ "uuid":
/*!***********************!*\
  !*** external "uuid" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("uuid");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__("./apps/admin-service/src/main.ts");
/******/ 	
/******/ })()
;