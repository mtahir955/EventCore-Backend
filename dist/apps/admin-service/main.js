/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((module) => {

module.exports = require("@nestjs/common");

/***/ }),
/* 2 */
/***/ ((module) => {

module.exports = require("@nestjs/core");

/***/ }),
/* 3 */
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
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AppModule = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(4);
const typeorm_2 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
const tenant_entity_1 = __webpack_require__(7);
const tenant_service_module_1 = __webpack_require__(8);
const rbac_service_1 = __webpack_require__(21);
const super_admin_service_1 = __webpack_require__(22);
const tenant_init_service_1 = __webpack_require__(23);
let AppModule = AppModule_1 = class AppModule {
    dataSource;
    configService;
    rbacService;
    superAdminService;
    tenantInitService;
    logger = new common_1.Logger(AppModule_1.name);
    constructor(dataSource, configService, rbacService, superAdminService, tenantInitService) {
        this.dataSource = dataSource;
        this.configService = configService;
        this.rbacService = rbacService;
        this.superAdminService = superAdminService;
        this.tenantInitService = tenantInitService;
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
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = AppModule_1 = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule.forRoot({ isGlobal: true }), typeorm_1.TypeOrmModule.forRootAsync({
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
            }), tenant_service_module_1.TenantServiceModule,],
    }),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof rbac_service_1.RbacService !== "undefined" && rbac_service_1.RbacService) === "function" ? _c : Object, typeof (_d = typeof super_admin_service_1.SuperAdminService !== "undefined" && super_admin_service_1.SuperAdminService) === "function" ? _d : Object, typeof (_e = typeof tenant_init_service_1.TenantInitService !== "undefined" && tenant_init_service_1.TenantInitService) === "function" ? _e : Object])
], AppModule);


/***/ }),
/* 4 */
/***/ ((module) => {

module.exports = require("@nestjs/typeorm");

/***/ }),
/* 5 */
/***/ ((module) => {

module.exports = require("typeorm");

/***/ }),
/* 6 */
/***/ ((module) => {

module.exports = require("@nestjs/config");

/***/ }),
/* 7 */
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
var _a, _b, _c, _d, _e, _f, _g;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = exports.SubscriptionPlan = exports.TenantStatus = void 0;
const typeorm_1 = __webpack_require__(5);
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
    primaryColor;
    secondaryColor;
    faviconUrl;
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
    (0, typeorm_1.Column)({ nullable: true, name: 'primary_color' }),
    __metadata("design:type", String)
], Tenant.prototype, "primaryColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'secondary_color' }),
    __metadata("design:type", String)
], Tenant.prototype, "secondaryColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'favicon_url' }),
    __metadata("design:type", String)
], Tenant.prototype, "faviconUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'enabled_features' }),
    __metadata("design:type", typeof (_d = typeof Record !== "undefined" && Record) === "function" ? _d : Object)
], Tenant.prototype, "enabledFeatures", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, name: 'settings' }),
    __metadata("design:type", typeof (_e = typeof Record !== "undefined" && Record) === "function" ? _e : Object)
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
    __metadata("design:type", typeof (_f = typeof Date !== "undefined" && Date) === "function" ? _f : Object)
], Tenant.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", typeof (_g = typeof Date !== "undefined" && Date) === "function" ? _g : Object)
], Tenant.prototype, "updatedAt", void 0);
exports.Tenant = Tenant = __decorate([
    (0, typeorm_1.Entity)({ name: 'tenants', schema: 'admin' })
], Tenant);


/***/ }),
/* 8 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantServiceModule = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(4);
const tenant_controller_1 = __webpack_require__(9);
const tenant_entity_1 = __webpack_require__(7);
const tenant_service_1 = __webpack_require__(11);
const tenant_connection_service_1 = __webpack_require__(20);
const rbac_service_1 = __webpack_require__(21);
const super_admin_service_1 = __webpack_require__(22);
const tenant_init_service_1 = __webpack_require__(23);
const tenant_database_init_service_1 = __webpack_require__(13);
const commons_1 = __webpack_require__(24);
let TenantServiceModule = class TenantServiceModule {
};
exports.TenantServiceModule = TenantServiceModule;
exports.TenantServiceModule = TenantServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([tenant_entity_1.Tenant]),
            commons_1.CommonsModule,
        ],
        controllers: [tenant_controller_1.TenantController],
        providers: [
            tenant_service_1.TenantService,
            tenant_connection_service_1.TenantConnectionService,
            rbac_service_1.RbacService,
            super_admin_service_1.SuperAdminService,
            tenant_init_service_1.TenantInitService,
            tenant_database_init_service_1.TenantDatabaseInitService,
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
/* 9 */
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantController = void 0;
const common_1 = __webpack_require__(1);
const swagger_1 = __webpack_require__(10);
const tenant_service_1 = __webpack_require__(11);
const create_tenant_dto_1 = __webpack_require__(16);
const update_tenant_dto_1 = __webpack_require__(18);
let TenantController = class TenantController {
    tenantService;
    constructor(tenantService) {
        this.tenantService = tenantService;
    }
    create(createTenantDto) {
        return this.tenantService.create(createTenantDto);
    }
    findAll() {
        return this.tenantService.findAll();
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
    activate(id) {
        return this.tenantService.activate(id);
    }
};
exports.TenantController = TenantController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new tenant' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Tenant created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request' }),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_b = typeof create_tenant_dto_1.CreateTenantDto !== "undefined" && create_tenant_dto_1.CreateTenantDto) === "function" ? _b : Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all tenants' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of tenants' }),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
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
    __metadata("design:paramtypes", [String, typeof (_c = typeof update_tenant_dto_1.UpdateTenantDto !== "undefined" && update_tenant_dto_1.UpdateTenantDto) === "function" ? _c : Object]),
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
    (0, swagger_1.ApiOperation)({ summary: 'Suspend a tenant (set status to INACTIVE)' }),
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
    (0, common_1.Controller)('tenants'),
    __metadata("design:paramtypes", [typeof (_a = typeof tenant_service_1.TenantService !== "undefined" && tenant_service_1.TenantService) === "function" ? _a : Object])
], TenantController);


/***/ }),
/* 10 */
/***/ ((module) => {

module.exports = require("@nestjs/swagger");

/***/ }),
/* 11 */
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
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantService = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(4);
const typeorm_2 = __webpack_require__(5);
const pg_1 = __webpack_require__(12);
const tenant_entity_1 = __webpack_require__(7);
const config_1 = __webpack_require__(6);
const tenant_database_init_service_1 = __webpack_require__(13);
const email_service_1 = __webpack_require__(15);
let TenantService = TenantService_1 = class TenantService {
    tenantRepository;
    configService;
    tenantDatabaseInitService;
    emailService;
    logger = new common_1.Logger(TenantService_1.name);
    constructor(tenantRepository, configService, tenantDatabaseInitService, emailService) {
        this.tenantRepository = tenantRepository;
        this.configService = configService;
        this.tenantDatabaseInitService = tenantDatabaseInitService;
        this.emailService = emailService;
    }
    async create(createTenantDto, createdBy) {
        try {
            const existingTenant = await this.tenantRepository.findOne({
                where: { subDomain: createTenantDto.subDomain },
            });
            if (existingTenant) {
                throw new common_1.BadRequestException(`Tenant with subdomain "${createTenantDto.subDomain}" already exists`);
            }
            const dbName = createTenantDto.dbName || `tenant_${createTenantDto.subDomain.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}`;
            const tenantName = createTenantDto.name;
            const dbUsername = `tenant_user_${dbName}`;
            const dbPassword = this.generateSecurePassword();
            await this.createTenantDatabase(dbName, dbUsername, dbPassword);
            const tenant = this.tenantRepository.create({
                name: createTenantDto.name,
                subDomain: createTenantDto.subDomain,
                customDomain: createTenantDto.customDomain,
                dbName,
                dbUsername,
                dbPassword,
                schemas: 'admin,users,auth',
                contactEmail: createTenantDto.contactEmail,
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
                logoUrl: createTenantDto.logoUrl,
                primaryColor: createTenantDto.primaryColor,
                secondaryColor: createTenantDto.secondaryColor,
                faviconUrl: createTenantDto.faviconUrl,
                enabledFeatures: createTenantDto.enabledFeatures,
                settings: createTenantDto.settings,
                notes: createTenantDto.notes,
                tags: createTenantDto.tags,
                status: tenant_entity_1.TenantStatus.ACTIVE,
                createdBy,
            });
            const savedTenant = await this.tenantRepository.save(tenant);
            this.logger.log(`✅ Tenant metadata saved: ${savedTenant.id}`);
            await this.tenantDatabaseInitService.initializeTenantDatabase(savedTenant.id, dbName, dbUsername, dbPassword, {
                email: createTenantDto.adminEmail,
                password: createTenantDto.adminPassword,
                firstName: createTenantDto.adminFirstName,
                middleName: createTenantDto.adminMiddleName,
                lastName: createTenantDto.adminLastName,
                fullName: `${createTenantDto.adminFirstName} ${createTenantDto.adminMiddleName || ''} ${createTenantDto.adminLastName}`.trim(),
                mobileNumber: createTenantDto.adminMobileNumber,
                userName: createTenantDto.adminUserName,
            });
            const { dbPassword: _, ...safeTenant } = savedTenant;
            return safeTenant;
        }
        catch (error) {
            this.logger.error(`❌ Failed to create tenant: ${error.message}`, error.stack);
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
    findAll(includeDeleted = false) {
        if (includeDeleted) {
            return this.tenantRepository.find();
        }
        return this.tenantRepository.find({
            where: { isDeleted: false },
        });
    }
    async findOne(id, includeDeleted = false) {
        const where = { id };
        if (!includeDeleted) {
            where.isDeleted = false;
        }
        const tenant = await this.tenantRepository.findOne({ where });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        const { dbPassword: _, ...safeTenant } = tenant;
        return safeTenant;
    }
    async update(id, updateTenantDto, updatedBy) {
        const tenant = await this.findOne(id, false);
        Object.assign(tenant, updateTenantDto, { updatedBy });
        const updatedTenant = await this.tenantRepository.save(tenant);
        const { dbPassword: _, ...safeTenant } = updatedTenant;
        return safeTenant;
    }
    async remove(id, deletedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        tenant.isDeleted = true;
        tenant.updatedBy = deletedBy;
        const deletedTenant = await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} marked as deleted (soft delete)`);
        const { dbPassword: _, ...safeTenant } = deletedTenant;
        return safeTenant;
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
        if (tenant.status === tenant_entity_1.TenantStatus.INACTIVE || tenant.status === tenant_entity_1.TenantStatus.SUSPENDED) {
            throw new common_1.BadRequestException(`Tenant ${id} is already suspended`);
        }
        tenant.status = tenant_entity_1.TenantStatus.INACTIVE;
        tenant.updatedBy = updatedBy;
        const updatedTenant = await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} suspended successfully`);
        const { dbPassword: _, ...safeTenant } = updatedTenant;
        return safeTenant;
    }
    async activate(id, updatedBy) {
        const tenant = await this.tenantRepository.findOne({ where: { id, isDeleted: false } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID ${id} not found`);
        }
        if (tenant.status === tenant_entity_1.TenantStatus.ACTIVE) {
            throw new common_1.BadRequestException(`Tenant ${id} is already active`);
        }
        tenant.status = tenant_entity_1.TenantStatus.ACTIVE;
        tenant.updatedBy = updatedBy;
        const updatedTenant = await this.tenantRepository.save(tenant);
        this.logger.log(`✅ Tenant ${id} activated successfully`);
        const { dbPassword: _, ...safeTenant } = updatedTenant;
        return safeTenant;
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
            if (userCheck.rows.length > 0) {
                this.logger.log(`ℹ️  User "${dbUsername}" already exists, granting privileges`);
            }
            else {
                await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD $1`, [dbPassword]);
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
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = TenantService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof tenant_database_init_service_1.TenantDatabaseInitService !== "undefined" && tenant_database_init_service_1.TenantDatabaseInitService) === "function" ? _c : Object, typeof (_d = typeof email_service_1.EmailService !== "undefined" && email_service_1.EmailService) === "function" ? _d : Object])
], TenantService);


/***/ }),
/* 12 */
/***/ ((module) => {

module.exports = require("pg");

/***/ }),
/* 13 */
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
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
const bcrypt = __importStar(__webpack_require__(14));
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
                await this.createAdminUser(tenantDataSource, schemaUser, adminUserData);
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
            (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted, is_first_login)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false, true)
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
/* 14 */
/***/ ((module) => {

module.exports = require("bcrypt");

/***/ }),
/* 15 */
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
const common_1 = __webpack_require__(1);
const config_1 = __webpack_require__(6);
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
/* 16 */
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CreateTenantDto = void 0;
const class_validator_1 = __webpack_require__(17);
const tenant_entity_1 = __webpack_require__(7);
class CreateTenantDto {
    name;
    dbName;
    subDomain;
    customDomain;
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
    primaryColor;
    secondaryColor;
    faviconUrl;
    enabledFeatures;
    settings;
    notes;
    tags;
    adminEmail;
    adminPassword;
    adminFirstName;
    adminMiddleName;
    adminLastName;
    adminMobileNumber;
    adminUserName;
}
exports.CreateTenantDto = CreateTenantDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "name", void 0);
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
    __metadata("design:type", typeof (_a = typeof tenant_entity_1.SubscriptionPlan !== "undefined" && tenant_entity_1.SubscriptionPlan) === "function" ? _a : Object)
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
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "logoUrl", void 0);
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
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "faviconUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", typeof (_b = typeof Record !== "undefined" && Record) === "function" ? _b : Object)
], CreateTenantDto.prototype, "enabledFeatures", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", typeof (_c = typeof Record !== "undefined" && Record) === "function" ? _c : Object)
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
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminEmail", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminPassword", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminFirstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminMiddleName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminLastName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminMobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTenantDto.prototype, "adminUserName", void 0);


/***/ }),
/* 17 */
/***/ ((module) => {

module.exports = require("class-validator");

/***/ }),
/* 18 */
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
exports.UpdateTenantDto = void 0;
const mapped_types_1 = __webpack_require__(19);
const class_validator_1 = __webpack_require__(17);
const create_tenant_dto_1 = __webpack_require__(16);
const tenant_entity_1 = __webpack_require__(7);
class UpdateTenantDto extends (0, mapped_types_1.PartialType)(create_tenant_dto_1.CreateTenantDto) {
    status;
}
exports.UpdateTenantDto = UpdateTenantDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(tenant_entity_1.TenantStatus),
    __metadata("design:type", typeof (_a = typeof tenant_entity_1.TenantStatus !== "undefined" && tenant_entity_1.TenantStatus) === "function" ? _a : Object)
], UpdateTenantDto.prototype, "status", void 0);


/***/ }),
/* 19 */
/***/ ((module) => {

module.exports = require("@nestjs/mapped-types");

/***/ }),
/* 20 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantConnectionService = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(5);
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
};
exports.TenantConnectionService = TenantConnectionService;
exports.TenantConnectionService = TenantConnectionService = __decorate([
    (0, common_1.Injectable)()
], TenantConnectionService);


/***/ }),
/* 21 */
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
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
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
                oauth_id           VARCHAR(255)
            );
        `);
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
/* 22 */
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
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
const bcrypt = __importStar(__webpack_require__(14));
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
                (id, first_name, middle_name, last_name, full_name, mobile_number, user_name, email, password, is_active, is_deleted)
                VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, false)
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
/* 23 */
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
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
const tenant_entity_1 = __webpack_require__(7);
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
/* 24 */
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
__exportStar(__webpack_require__(25), exports);
__exportStar(__webpack_require__(26), exports);
__exportStar(__webpack_require__(27), exports);
__exportStar(__webpack_require__(28), exports);
__exportStar(__webpack_require__(29), exports);
__exportStar(__webpack_require__(30), exports);
__exportStar(__webpack_require__(32), exports);
__exportStar(__webpack_require__(15), exports);


/***/ }),
/* 25 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsModule = void 0;
const common_1 = __webpack_require__(1);
const commons_service_1 = __webpack_require__(26);
const email_service_1 = __webpack_require__(15);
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
/* 26 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsService = void 0;
const common_1 = __webpack_require__(1);
let CommonsService = class CommonsService {
};
exports.CommonsService = CommonsService;
exports.CommonsService = CommonsService = __decorate([
    (0, common_1.Injectable)()
], CommonsService);


/***/ }),
/* 27 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Public = exports.IS_PUBLIC_KEY = void 0;
const common_1 = __webpack_require__(1);
exports.IS_PUBLIC_KEY = 'isPublic';
const Public = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.Public = Public;


/***/ }),
/* 28 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RequireAnyPermission = exports.RequirePermission = exports.REQUIRE_PERMISSION_KEY = exports.PERMISSIONS_KEY = void 0;
const common_1 = __webpack_require__(1);
exports.PERMISSIONS_KEY = 'permissions';
exports.REQUIRE_PERMISSION_KEY = 'requirePermission';
const RequirePermission = (permissionName) => (0, common_1.SetMetadata)(exports.REQUIRE_PERMISSION_KEY, permissionName);
exports.RequirePermission = RequirePermission;
const RequireAnyPermission = (...permissionNames) => (0, common_1.SetMetadata)(exports.PERMISSIONS_KEY, permissionNames);
exports.RequireAnyPermission = RequireAnyPermission;


/***/ }),
/* 29 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = void 0;
const common_1 = __webpack_require__(1);
exports.Tenant = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'];
    if (!tenantId)
        throw new common_1.BadRequestException('Missing X-Tenant-ID header');
    return tenantId;
});


/***/ }),
/* 30 */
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.JwtAuthGuard = void 0;
const common_1 = __webpack_require__(1);
const core_1 = __webpack_require__(2);
const jwt_1 = __webpack_require__(31);
const config_1 = __webpack_require__(6);
const guard_decorator_1 = __webpack_require__(27);
let JwtAuthGuard = class JwtAuthGuard {
    jwtService;
    configService;
    reflector;
    constructor(jwtService, configService, reflector) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.reflector = reflector;
    }
    canActivate(context) {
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
            request.user = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET'),
            });
            return true;
        }
        catch (err) {
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof jwt_1.JwtService !== "undefined" && jwt_1.JwtService) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof core_1.Reflector !== "undefined" && core_1.Reflector) === "function" ? _c : Object])
], JwtAuthGuard);


/***/ }),
/* 31 */
/***/ ((module) => {

module.exports = require("@nestjs/jwt");

/***/ }),
/* 32 */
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
const common_1 = __webpack_require__(1);
const config_1 = __webpack_require__(6);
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


/***/ })
/******/ 	]);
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
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
var exports = __webpack_exports__;

Object.defineProperty(exports, "__esModule", ({ value: true }));
const common_1 = __webpack_require__(1);
const core_1 = __webpack_require__(2);
const app_module_1 = __webpack_require__(3);
const config_1 = __webpack_require__(6);
const swagger_1 = __webpack_require__(10);
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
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

})();

/******/ })()
;