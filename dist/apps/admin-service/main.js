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
var AppModule_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AppModule = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(4);
const typeorm_2 = __webpack_require__(5);
const config_1 = __webpack_require__(6);
const tenant_entity_1 = __webpack_require__(7);
const tenant_service_module_1 = __webpack_require__(8);
const bcrypt = __importStar(__webpack_require__(17));
let AppModule = AppModule_1 = class AppModule {
    dataSource;
    configService;
    logger = new common_1.Logger(AppModule_1.name);
    constructor(dataSource, configService) {
        this.dataSource = dataSource;
        this.configService = configService;
    }
    async onApplicationBootstrap() {
        if (!this.dataSource.isInitialized) {
            this.logger.error('❌ Admin DB not initialized');
            return;
        }
        this.logger.log(`✅ Admin DB connected successfully to "${this.dataSource.options.database}"`);
        await this.ensureDefaultTenant();
        await this.ensureDefaultSuperUser();
    }
    async ensureDefaultTenant() {
        const tenantRepository = this.dataSource.getRepository(tenant_entity_1.Tenant);
        const defaultDbName = 'eventra_main';
        const existingTenant = await tenantRepository.findOne({ where: { dbName: defaultDbName } });
        if (!existingTenant) {
            const tenant = tenantRepository.create({
                name: 'Super Admin',
                subDomain: 'admin',
                dbName: defaultDbName,
                dbUsername: 'postgres',
                dbPassword: 'abcd1234',
                schemas: 'admin,users,auth',
                status: tenant_entity_1.TenantStatus.ACTIVE,
                createdBy: 'system',
            });
            await tenantRepository.save(tenant);
            this.logger.log(`✅ Default tenant created: ${tenant.dbName}`);
        }
    }
    async ensureDefaultSuperUser() {
        const email = 'owner@event-core.com';
        const schemaUser = this.configService.get('DB_SCHEMA_USER');
        const tableName = 'users';
        const hashedPassword = await bcrypt.hash('event@core#master', 10);
        const tableCheck = await this.dataSource.query(`
        SELECT 1 
        FROM information_schema.tables 
        WHERE table_schema = '${schemaUser}' 
        AND table_name = '${tableName}';
    `);
        if (tableCheck.length === 0) {
            this.logger.log(`📌 Table "${schemaUser}.${tableName}" does not exist. Creating...`);
            await this.dataSource.query(`
            CREATE TABLE "${schemaUser}"."${tableName}" (
                "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "firstName" VARCHAR(255),
                "middleName" VARCHAR(255),
                "lastName" VARCHAR(255),
                "fullName" VARCHAR(255) NOT NULL,
                "password" VARCHAR(255) NOT NULL,
                "mobileNumber" VARCHAR(50) NOT NULL UNIQUE,
                "userName" VARCHAR(100) NOT NULL UNIQUE,
                "email" VARCHAR(255) NOT NULL UNIQUE,
                "isActive" BOOLEAN DEFAULT true,
                "isDeleted" BOOLEAN DEFAULT false
            );
        `);
            this.logger.log(`✅ Table "${schemaUser}.${tableName}" created successfully`);
        }
        else {
            this.logger.log(`✔ Table "${schemaUser}.${tableName}" already exists`);
        }
        await this.dataSource.query(`
            INSERT INTO "${schemaUser}"."${tableName}" (
                "id", "firstName", "middleName", "lastName", "fullName",
                "mobileNumber", "userName", "email", "password", "isActive", "isDeleted"
            )
            SELECT
                gen_random_uuid(), 'Event', 'Core', 'Owner', 'Event Core Owner',
                '03001234567', 'saasOwner', '${email}', '${hashedPassword}', true, false
            WHERE NOT EXISTS (
                SELECT 1 FROM "${schemaUser}"."${tableName}" WHERE email = '${email}'
            );
        `);
        this.logger.log('✅ Default super admin user ensured in master DB');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = AppModule_1 = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (config) => {
                    const dbType = config.get('DB_TYPE');
                    const dbHost = config.get('DB_HOST');
                    const dbPort = parseInt(config.get('DB_PORT'), 10);
                    const dbUser = config.get('DB_USERNAME');
                    const dbPass = config.get('DB_PASSWORD');
                    const dbName = config.get('DB_NAME');
                    const schema = config.get('DB_SCHEMA_ADMIN');
                    const schemaAuth = config.get('DB_SCHEMA_AUTH');
                    const schemaUser = config.get('DB_SCHEMA_USER');
                    const rootConnection = new typeorm_2.DataSource({
                        type: dbType,
                        host: dbHost,
                        port: dbPort,
                        username: dbUser,
                        password: dbPass,
                        database: 'postgres',
                    });
                    await rootConnection.initialize();
                    const result = await rootConnection.query(`SELECT 1 FROM pg_database WHERE datname = '${dbName}';`);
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
                        type: dbType,
                        host: dbHost,
                        port: dbPort,
                        username: dbUser,
                        password: dbPass,
                        database: dbName,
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
                },
            }),
            tenant_service_module_1.TenantServiceModule,
        ],
    }),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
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
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = exports.TenantStatus = void 0;
const typeorm_1 = __webpack_require__(5);
var TenantStatus;
(function (TenantStatus) {
    TenantStatus["ACTIVE"] = "ACTIVE";
    TenantStatus["INACTIVE"] = "INACTIVE";
})(TenantStatus || (exports.TenantStatus = TenantStatus = {}));
let Tenant = class Tenant {
    id;
    name;
    subDomain;
    dbName;
    schemas;
    dbUsername;
    dbPassword;
    createdBy;
    updatedBy;
    status;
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
    (0, typeorm_1.Column)({ nullable: true, name: 'created_by' }),
    __metadata("design:type", String)
], Tenant.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'updated_by' }),
    __metadata("design:type", String)
], Tenant.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE, name: 'status' }),
    __metadata("design:type", String)
], Tenant.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", typeof (_a = typeof Date !== "undefined" && Date) === "function" ? _a : Object)
], Tenant.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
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
const tenant_service_1 = __webpack_require__(10);
const tenant_connection_service_1 = __webpack_require__(16);
let TenantServiceModule = class TenantServiceModule {
};
exports.TenantServiceModule = TenantServiceModule;
exports.TenantServiceModule = TenantServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([tenant_entity_1.Tenant]),
        ],
        controllers: [tenant_controller_1.TenantController],
        providers: [tenant_service_1.TenantService, tenant_connection_service_1.TenantConnectionService],
        exports: [tenant_service_1.TenantService, tenant_connection_service_1.TenantConnectionService],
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
const tenant_service_1 = __webpack_require__(10);
const create_tenant_dto_1 = __webpack_require__(12);
const update_tenant_dto_1 = __webpack_require__(14);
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
};
exports.TenantController = TenantController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_b = typeof create_tenant_dto_1.CreateTenantDto !== "undefined" && create_tenant_dto_1.CreateTenantDto) === "function" ? _b : Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, typeof (_c = typeof update_tenant_dto_1.UpdateTenantDto !== "undefined" && update_tenant_dto_1.UpdateTenantDto) === "function" ? _c : Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "remove", null);
exports.TenantController = TenantController = __decorate([
    (0, common_1.Controller)('tenants'),
    __metadata("design:paramtypes", [typeof (_a = typeof tenant_service_1.TenantService !== "undefined" && tenant_service_1.TenantService) === "function" ? _a : Object])
], TenantController);


/***/ }),
/* 10 */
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
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TenantService = void 0;
const common_1 = __webpack_require__(1);
const typeorm_1 = __webpack_require__(4);
const typeorm_2 = __webpack_require__(5);
const pg_1 = __webpack_require__(11);
const tenant_entity_1 = __webpack_require__(7);
const config_1 = __webpack_require__(6);
let TenantService = class TenantService {
    tenantRepository;
    configService;
    constructor(tenantRepository, configService) {
        this.tenantRepository = tenantRepository;
        this.configService = configService;
    }
    async create(createTenantDto, createdBy) {
        const dbName = createTenantDto.dbName || `tenant_${Date.now()}`;
        const tenantName = createTenantDto.name;
        const dbUsername = `tenant_user_${tenantName}`;
        const dbPassword = `tenant_user_${tenantName}`;
        await this.createTenantDatabase(dbName, dbUsername, dbPassword);
        const tenant = this.tenantRepository.create({
            ...createTenantDto, dbName, dbUsername, dbPassword, createdBy,
        });
        const savedTenant = await this.tenantRepository.save(tenant);
        const { dbPassword: _, ...safeTenant } = savedTenant;
        return safeTenant;
    }
    findAll() {
        return this.tenantRepository.find();
    }
    async findOne(id) {
        const tenant = await this.tenantRepository.findOne({ where: { id } });
        if (!tenant)
            throw new common_1.NotFoundException(`Tenant ${id} not found`);
        const { dbPassword: _, ...safeTenant } = tenant;
        return safeTenant;
    }
    async update(id, updateTenantDto, updatedBy) {
        const tenant = await this.findOne(id);
        Object.assign(tenant, updateTenantDto, { updatedBy });
        return this.tenantRepository.save(tenant);
    }
    async remove(id) {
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
    }
    async createTenantDatabase(dbName, dbUsername, dbPassword) {
        const client = new pg_1.Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        await client.connect();
        await client.query(`CREATE DATABASE "${dbName}"`);
        await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD '${dbPassword}'`);
        await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUsername}"`);
        await client.end();
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
], TenantService);


/***/ }),
/* 11 */
/***/ ((module) => {

module.exports = require("pg");

/***/ }),
/* 12 */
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
exports.CreateTenantDto = void 0;
const class_validator_1 = __webpack_require__(13);
class CreateTenantDto {
    name;
    dbName;
    subDomain;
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
    __metadata("design:type", String)
], CreateTenantDto.prototype, "subDomain", void 0);


/***/ }),
/* 13 */
/***/ ((module) => {

module.exports = require("class-validator");

/***/ }),
/* 14 */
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
const mapped_types_1 = __webpack_require__(15);
const class_validator_1 = __webpack_require__(13);
const create_tenant_dto_1 = __webpack_require__(12);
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
/* 15 */
/***/ ((module) => {

module.exports = require("@nestjs/mapped-types");

/***/ }),
/* 16 */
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
/* 17 */
/***/ ((module) => {

module.exports = require("bcrypt");

/***/ }),
/* 18 */
/***/ ((module) => {

module.exports = require("@nestjs/swagger");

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
const swagger_1 = __webpack_require__(18);
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('ADMIN_SERVICE_PORT') || 8082;
    const DEFAULT_TENANT_ID = configService.get('DEFAULT_TENANT_ID');
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Event Core - Admin Service APIs')
        .setDescription('Handles user management and tenant-level operations')
        .setVersion('1.0')
        .addBearerAuth()
        .addServer(`http://localhost:${port}`)
        .addApiKey({
        type: 'apiKey',
        name: 'X-Tenant-ID',
        in: 'header',
        description: 'Tenant ID for multi-tenancy',
    }, 'X-Tenant-ID')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            requestInterceptor: (req) => {
                if (!req.headers['x-tenant-id']) {
                    req.headers['x-tenant-id'] = DEFAULT_TENANT_ID;
                }
                return req;
            },
        },
    });
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });
    await app.listen(port);
    console.log(`✅ Admin service running on http://localhost:${port}`);
}
bootstrap();

})();

/******/ })()
;