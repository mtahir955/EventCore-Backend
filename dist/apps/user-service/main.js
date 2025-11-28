/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./apps/user-service/src/controllers/endpoint-permission.controller.ts":
/*!*****************************************************************************!*\
  !*** ./apps/user-service/src/controllers/endpoint-permission.controller.ts ***!
  \*****************************************************************************/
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
exports.EndpointPermissionController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const endpoint_permission_service_1 = __webpack_require__(/*! ../services/endpoint-permission.service */ "./apps/user-service/src/services/endpoint-permission.service.ts");
const create_endpoint_permission_dto_1 = __webpack_require__(/*! ../dto/create-endpoint-permission.dto */ "./apps/user-service/src/dto/create-endpoint-permission.dto.ts");
const update_endpoint_permission_dto_1 = __webpack_require__(/*! ../dto/update-endpoint-permission.dto */ "./apps/user-service/src/dto/update-endpoint-permission.dto.ts");
const permission_decorator_1 = __webpack_require__(/*! @app/commons/decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts");
let EndpointPermissionController = class EndpointPermissionController {
    endpointPermissionService;
    constructor(endpointPermissionService) {
        this.endpointPermissionService = endpointPermissionService;
    }
    async create(req, createDto) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.create(tenantId, createDto);
    }
    async findAll(req) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.findAll(tenantId);
    }
    async findOne(req, id) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.findOne(tenantId, id);
    }
    async update(req, id, updateDto) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.update(tenantId, id, updateDto);
    }
    async remove(req, id) {
        const tenantId = req.tenantId;
        return this.endpointPermissionService.remove(tenantId, id);
    }
};
exports.EndpointPermissionController = EndpointPermissionController;
__decorate([
    (0, common_1.Post)(),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Create endpoint-permission mapping' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Mapping created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_b = typeof create_endpoint_permission_dto_1.CreateEndpointPermissionDto !== "undefined" && create_endpoint_permission_dto_1.CreateEndpointPermissionDto) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], EndpointPermissionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all endpoint-permission mappings' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of mappings' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EndpointPermissionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get endpoint-permission mapping by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Mapping found' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Mapping not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EndpointPermissionController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Update endpoint-permission mapping' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Mapping updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Mapping not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, typeof (_c = typeof update_endpoint_permission_dto_1.UpdateEndpointPermissionDto !== "undefined" && update_endpoint_permission_dto_1.UpdateEndpointPermissionDto) === "function" ? _c : Object]),
    __metadata("design:returntype", Promise)
], EndpointPermissionController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete endpoint-permission mapping' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Mapping deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Mapping not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EndpointPermissionController.prototype, "remove", null);
exports.EndpointPermissionController = EndpointPermissionController = __decorate([
    (0, swagger_1.ApiTags)('Endpoint Permissions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('endpoint-permissions'),
    __metadata("design:paramtypes", [typeof (_a = typeof endpoint_permission_service_1.EndpointPermissionService !== "undefined" && endpoint_permission_service_1.EndpointPermissionService) === "function" ? _a : Object])
], EndpointPermissionController);


/***/ }),

/***/ "./apps/user-service/src/controllers/permission.controller.ts":
/*!********************************************************************!*\
  !*** ./apps/user-service/src/controllers/permission.controller.ts ***!
  \********************************************************************/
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
exports.PermissionController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const permission_service_1 = __webpack_require__(/*! ../services/permission.service */ "./apps/user-service/src/services/permission.service.ts");
const create_permission_dto_1 = __webpack_require__(/*! ../dto/create-permission.dto */ "./apps/user-service/src/dto/create-permission.dto.ts");
const update_permission_dto_1 = __webpack_require__(/*! ../dto/update-permission.dto */ "./apps/user-service/src/dto/update-permission.dto.ts");
const query_permission_dto_1 = __webpack_require__(/*! ../dto/query-permission.dto */ "./apps/user-service/src/dto/query-permission.dto.ts");
const permission_decorator_1 = __webpack_require__(/*! @app/commons/decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts");
let PermissionController = class PermissionController {
    permissionService;
    constructor(permissionService) {
        this.permissionService = permissionService;
    }
    async create(req, createPermissionDto) {
        const tenantId = req.tenantId;
        return this.permissionService.create(tenantId, createPermissionDto);
    }
    async findAll(req, queryDto) {
        const tenantId = req.tenantId;
        return this.permissionService.findAll(tenantId, queryDto);
    }
    async findOne(req, id) {
        const tenantId = req.tenantId;
        return this.permissionService.findOne(tenantId, id);
    }
    async update(req, id, updatePermissionDto) {
        const tenantId = req.tenantId;
        return this.permissionService.update(tenantId, id, updatePermissionDto);
    }
    async remove(req, id) {
        const tenantId = req.tenantId;
        return this.permissionService.remove(tenantId, id);
    }
};
exports.PermissionController = PermissionController;
__decorate([
    (0, common_1.Post)(),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new permission' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Permission created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_b = typeof create_permission_dto_1.CreatePermissionDto !== "undefined" && create_permission_dto_1.CreatePermissionDto) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all permissions with search and pagination' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_c = typeof query_permission_dto_1.QueryPermissionDto !== "undefined" && query_permission_dto_1.QueryPermissionDto) === "function" ? _c : Object]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get permission by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a permission' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission updated successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, typeof (_d = typeof update_permission_dto_1.UpdatePermissionDto !== "undefined" && update_permission_dto_1.UpdatePermissionDto) === "function" ? _d : Object]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_PERMISSIONS'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a permission' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission deleted successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "remove", null);
exports.PermissionController = PermissionController = __decorate([
    (0, swagger_1.ApiTags)('Permissions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('permissions'),
    __metadata("design:paramtypes", [typeof (_a = typeof permission_service_1.PermissionService !== "undefined" && permission_service_1.PermissionService) === "function" ? _a : Object])
], PermissionController);


/***/ }),

/***/ "./apps/user-service/src/controllers/role.controller.ts":
/*!**************************************************************!*\
  !*** ./apps/user-service/src/controllers/role.controller.ts ***!
  \**************************************************************/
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
exports.RoleController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const role_service_1 = __webpack_require__(/*! ../services/role.service */ "./apps/user-service/src/services/role.service.ts");
const create_role_dto_1 = __webpack_require__(/*! ../dto/create-role.dto */ "./apps/user-service/src/dto/create-role.dto.ts");
const update_role_dto_1 = __webpack_require__(/*! ../dto/update-role.dto */ "./apps/user-service/src/dto/update-role.dto.ts");
const query_role_dto_1 = __webpack_require__(/*! ../dto/query-role.dto */ "./apps/user-service/src/dto/query-role.dto.ts");
const permission_decorator_1 = __webpack_require__(/*! @app/commons/decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts");
let RoleController = class RoleController {
    roleService;
    constructor(roleService) {
        this.roleService = roleService;
    }
    async create(req, createRoleDto) {
        const tenantId = req.tenantId;
        return this.roleService.create(tenantId, createRoleDto);
    }
    async findAll(req, queryDto) {
        const tenantId = req.tenantId;
        return this.roleService.findAll(tenantId, queryDto);
    }
    async findOne(req, id) {
        const tenantId = req.tenantId;
        return this.roleService.findOne(tenantId, id);
    }
    async update(req, id, updateRoleDto) {
        const tenantId = req.tenantId;
        return this.roleService.update(tenantId, id, updateRoleDto);
    }
    async remove(req, id) {
        const tenantId = req.tenantId;
        return this.roleService.remove(tenantId, id);
    }
    async linkPermission(req, roleId, permissionId) {
        const tenantId = req.tenantId;
        return this.roleService.linkPermission(tenantId, { roleId, permissionId });
    }
    async unlinkPermission(req, roleId, permissionId) {
        const tenantId = req.tenantId;
        return this.roleService.unlinkPermission(tenantId, { roleId, permissionId });
    }
};
exports.RoleController = RoleController;
__decorate([
    (0, common_1.Post)(),
    (0, permission_decorator_1.RequirePermission)('MANAGE_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new role' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Role created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_b = typeof create_role_dto_1.CreateRoleDto !== "undefined" && create_role_dto_1.CreateRoleDto) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all roles with search and pagination' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of roles' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_c = typeof query_role_dto_1.QueryRoleDto !== "undefined" && query_role_dto_1.QueryRoleDto) === "function" ? _c : Object]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permission_decorator_1.RequirePermission)('VIEW_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Get role by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Role found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a role' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Role updated successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, typeof (_d = typeof update_role_dto_1.UpdateRoleDto !== "undefined" && update_role_dto_1.UpdateRoleDto) === "function" ? _d : Object]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a role' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Role deleted successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':roleId/permissions/:permissionId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Link permission to role' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission linked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('permissionId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "linkPermission", null);
__decorate([
    (0, common_1.Delete)(':roleId/permissions/:permissionId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_ROLES'),
    (0, swagger_1.ApiOperation)({ summary: 'Unlink permission from role' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission unlinked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('permissionId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], RoleController.prototype, "unlinkPermission", null);
exports.RoleController = RoleController = __decorate([
    (0, swagger_1.ApiTags)('Roles'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('roles'),
    __metadata("design:paramtypes", [typeof (_a = typeof role_service_1.RoleService !== "undefined" && role_service_1.RoleService) === "function" ? _a : Object])
], RoleController);


/***/ }),

/***/ "./apps/user-service/src/controllers/user.controller.ts":
/*!**************************************************************!*\
  !*** ./apps/user-service/src/controllers/user.controller.ts ***!
  \**************************************************************/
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
var _a, _b, _c, _d, _e, _f, _g, _h;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.UserController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const user_service_1 = __webpack_require__(/*! ../services/user.service */ "./apps/user-service/src/services/user.service.ts");
const create_user_dto_1 = __webpack_require__(/*! ../dto/create-user.dto */ "./apps/user-service/src/dto/create-user.dto.ts");
const create_staff_user_dto_1 = __webpack_require__(/*! ../dto/create-staff-user.dto */ "./apps/user-service/src/dto/create-staff-user.dto.ts");
const update_user_dto_1 = __webpack_require__(/*! ../dto/update-user.dto */ "./apps/user-service/src/dto/update-user.dto.ts");
const update_theme_dto_1 = __webpack_require__(/*! ../dto/update-theme.dto */ "./apps/user-service/src/dto/update-theme.dto.ts");
const guard_decorator_1 = __webpack_require__(/*! @app/commons/decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts");
const signup_dto_1 = __webpack_require__(/*! ../dto/signup.dto */ "./apps/user-service/src/dto/signup.dto.ts");
const oauth_signup_dto_1 = __webpack_require__(/*! ../dto/oauth-signup.dto */ "./apps/user-service/src/dto/oauth-signup.dto.ts");
const permission_decorator_1 = __webpack_require__(/*! @app/commons/decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts");
let UserController = class UserController {
    userService;
    constructor(userService) {
        this.userService = userService;
    }
    async findAll(req) {
        const tenantId = req.tenantId;
        return this.userService.findAll(tenantId);
    }
    async findOne(req, id) {
        const tenantId = req.tenantId;
        return this.userService.findOne(tenantId, id);
    }
    async findOneByEmail(req, email) {
        const tenantId = req.tenantId;
        if (!tenantId) {
            throw new common_1.BadRequestException('Tenant ID is required in X-Tenant-ID header');
        }
        if (!email) {
            throw new common_1.BadRequestException('Email parameter is required');
        }
        return this.userService.findOneByEmail(tenantId, email);
    }
    async create(req, dto) {
        const tenantId = req.tenantId;
        return this.userService.create(tenantId, dto, false);
    }
    async createStaff(req, dto) {
        const tenantId = req.tenantId;
        return this.userService.create(tenantId, dto, true);
    }
    async update(req, id, dto) {
        const tenantId = req.tenantId;
        return this.userService.update(tenantId, id, dto);
    }
    async remove(req, id) {
        const tenantId = req.tenantId;
        return this.userService.remove(tenantId, id);
    }
    async linkRole(req, userId, roleId) {
        const tenantId = req.tenantId;
        return this.userService.linkRole(tenantId, userId, roleId);
    }
    async unlinkRole(req, userId, roleId) {
        const tenantId = req.tenantId;
        return this.userService.unlinkRole(tenantId, userId, roleId);
    }
    async linkPermission(req, userId, permissionId) {
        const tenantId = req.tenantId;
        return this.userService.linkPermission(tenantId, userId, permissionId);
    }
    async unlinkPermission(req, userId, permissionId) {
        const tenantId = req.tenantId;
        return this.userService.unlinkPermission(tenantId, userId, permissionId);
    }
    async signup(req, signupDto) {
        const tenantId = req.tenantId;
        return this.userService.signup(tenantId, signupDto);
    }
    async oauthSignup(req, oauthDto) {
        const tenantId = req.tenantId;
        return this.userService.oauthSignup(tenantId, oauthDto);
    }
    async updateMyTheme(req, updateThemeDto) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        if (!userId) {
            throw new common_1.BadRequestException('User not authenticated');
        }
        return this.userService.updateTheme(tenantId, userId, updateThemeDto);
    }
    async updateUserTheme(req, id, updateThemeDto) {
        const tenantId = req.tenantId;
        return this.userService.updateTheme(tenantId, id, updateThemeDto);
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Get)(),
    (0, permission_decorator_1.RequirePermission)('VIEW_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all users' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of users' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permission_decorator_1.RequirePermission)('VIEW_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findOne", null);
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Get)('email/:email'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findOneByEmail", null);
__decorate([
    (0, common_1.Post)(),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new user' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_b = typeof create_user_dto_1.CreateUserDto !== "undefined" && create_user_dto_1.CreateUserDto) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('staff'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new staff user with STAFF role' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Staff user created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_c = typeof create_staff_user_dto_1.CreateStaffUserDto !== "undefined" && create_staff_user_dto_1.CreateStaffUserDto) === "function" ? _c : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "createStaff", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User updated successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, typeof (_d = typeof update_user_dto_1.UpdateUserDto !== "undefined" && update_user_dto_1.UpdateUserDto) === "function" ? _d : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User deleted successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':userId/roles/:roleId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Link role to user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Role linked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "linkRole", null);
__decorate([
    (0, common_1.Delete)(':userId/roles/:roleId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Unlink role from user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Role unlinked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "unlinkRole", null);
__decorate([
    (0, common_1.Post)(':userId/permissions/:permissionId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Link permission to user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission linked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('permissionId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "linkPermission", null);
__decorate([
    (0, common_1.Delete)(':userId/permissions/:permissionId'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({ summary: 'Unlink permission from user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Permission unlinked successfully' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('permissionId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "unlinkPermission", null);
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Post)('signup'),
    (0, swagger_1.ApiOperation)({ summary: 'Signup new BUYER user with email/password' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User signed up successfully' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'User already exists' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_e = typeof signup_dto_1.SignupDto !== "undefined" && signup_dto_1.SignupDto) === "function" ? _e : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "signup", null);
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Post)('oauth-signup'),
    (0, swagger_1.ApiOperation)({ summary: 'Signup new BUYER user with OAuth (Google/Apple)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User signed up via OAuth successfully' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'User already exists' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_f = typeof oauth_signup_dto_1.OAuthSignupDto !== "undefined" && oauth_signup_dto_1.OAuthSignupDto) === "function" ? _f : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "oauthSignup", null);
__decorate([
    (0, common_1.Put)('me/theme'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update current user theme preference',
        description: 'Update the theme preference for the currently authenticated user. Theme can be "light" or "dark".'
    }),
    (0, swagger_1.ApiBody)({ type: update_theme_dto_1.UpdateThemeDto }),
    (0, swagger_1.ApiResponse)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - invalid theme value' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'User not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_g = typeof update_theme_dto_1.UpdateThemeDto !== "undefined" && update_theme_dto_1.UpdateThemeDto) === "function" ? _g : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "updateMyTheme", null);
__decorate([
    (0, common_1.Put)(':id/theme'),
    (0, permission_decorator_1.RequirePermission)('MANAGE_USERS'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update user theme preference by ID',
        description: 'Update the theme preference for a specific user. Requires MANAGE_USERS permission.'
    }),
    (0, swagger_1.ApiBody)({ type: update_theme_dto_1.UpdateThemeDto }),
    (0, swagger_1.ApiResponse)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - invalid theme value' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - insufficient permissions' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'User not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, typeof (_h = typeof update_theme_dto_1.UpdateThemeDto !== "undefined" && update_theme_dto_1.UpdateThemeDto) === "function" ? _h : Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "updateUserTheme", null);
exports.UserController = UserController = __decorate([
    (0, swagger_1.ApiTags)('Users'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('users'),
    __metadata("design:paramtypes", [typeof (_a = typeof user_service_1.UserService !== "undefined" && user_service_1.UserService) === "function" ? _a : Object])
], UserController);


/***/ }),

/***/ "./apps/user-service/src/dto/create-endpoint-permission.dto.ts":
/*!*********************************************************************!*\
  !*** ./apps/user-service/src/dto/create-endpoint-permission.dto.ts ***!
  \*********************************************************************/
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
exports.CreateEndpointPermissionDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class CreateEndpointPermissionDto {
    method;
    endpoint;
    controller;
    action;
    permissionId;
    description;
    isActive = true;
}
exports.CreateEndpointPermissionDto = CreateEndpointPermissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(10),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(500),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "endpoint", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "controller", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "action", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "permissionId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateEndpointPermissionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateEndpointPermissionDto.prototype, "isActive", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/create-permission.dto.ts":
/*!************************************************************!*\
  !*** ./apps/user-service/src/dto/create-permission.dto.ts ***!
  \************************************************************/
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
exports.CreatePermissionDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class CreatePermissionDto {
    name;
    description;
}
exports.CreatePermissionDto = CreatePermissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreatePermissionDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreatePermissionDto.prototype, "description", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/create-role.dto.ts":
/*!******************************************************!*\
  !*** ./apps/user-service/src/dto/create-role.dto.ts ***!
  \******************************************************/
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
exports.CreateRoleDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class CreateRoleDto {
    name;
    description;
}
exports.CreateRoleDto = CreateRoleDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateRoleDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRoleDto.prototype, "description", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/create-staff-user.dto.ts":
/*!************************************************************!*\
  !*** ./apps/user-service/src/dto/create-staff-user.dto.ts ***!
  \************************************************************/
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
exports.CreateStaffUserDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class CreateStaffUserDto {
    firstName;
    middleName;
    lastName;
    fullName;
    userName;
    mobileNumber;
    email;
    password;
}
exports.CreateStaffUserDto = CreateStaffUserDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "middleName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "fullName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "userName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "mobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], CreateStaffUserDto.prototype, "password", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/create-user.dto.ts":
/*!******************************************************!*\
  !*** ./apps/user-service/src/dto/create-user.dto.ts ***!
  \******************************************************/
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
exports.CreateUserDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class CreateUserDto {
    firstName;
    middleName;
    lastName;
    fullName;
    userName;
    mobileNumber;
    email;
    password;
}
exports.CreateUserDto = CreateUserDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "middleName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "fullName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "userName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "mobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], CreateUserDto.prototype, "password", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/oauth-signup.dto.ts":
/*!*******************************************************!*\
  !*** ./apps/user-service/src/dto/oauth-signup.dto.ts ***!
  \*******************************************************/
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
exports.OAuthSignupDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class OAuthSignupDto {
    provider;
    oauthId;
    email;
    firstName;
    middleName;
    lastName;
    mobileNumber;
    userName;
    profilePicture;
}
exports.OAuthSignupDto = OAuthSignupDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "provider", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "oauthId", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "middleName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "mobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "userName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], OAuthSignupDto.prototype, "profilePicture", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/query-permission.dto.ts":
/*!***********************************************************!*\
  !*** ./apps/user-service/src/dto/query-permission.dto.ts ***!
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
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.QueryPermissionDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const class_transformer_1 = __webpack_require__(/*! class-transformer */ "class-transformer");
class QueryPermissionDto {
    search;
    page = 1;
    limit = 10;
    sortBy = 'name';
    sortOrder = 'ASC';
}
exports.QueryPermissionDto = QueryPermissionDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryPermissionDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], QueryPermissionDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], QueryPermissionDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryPermissionDto.prototype, "sortBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryPermissionDto.prototype, "sortOrder", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/query-role.dto.ts":
/*!*****************************************************!*\
  !*** ./apps/user-service/src/dto/query-role.dto.ts ***!
  \*****************************************************/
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
exports.QueryRoleDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const class_transformer_1 = __webpack_require__(/*! class-transformer */ "class-transformer");
class QueryRoleDto {
    search;
    page = 1;
    limit = 10;
    sortBy = 'name';
    sortOrder = 'ASC';
}
exports.QueryRoleDto = QueryRoleDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryRoleDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], QueryRoleDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], QueryRoleDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryRoleDto.prototype, "sortBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryRoleDto.prototype, "sortOrder", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/signup.dto.ts":
/*!*************************************************!*\
  !*** ./apps/user-service/src/dto/signup.dto.ts ***!
  \*************************************************/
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
exports.SignupDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class SignupDto {
    email;
    password;
    firstName;
    middleName;
    lastName;
    mobileNumber;
    userName;
}
exports.SignupDto = SignupDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SignupDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], SignupDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignupDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignupDto.prototype, "middleName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignupDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignupDto.prototype, "mobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignupDto.prototype, "userName", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/update-endpoint-permission.dto.ts":
/*!*********************************************************************!*\
  !*** ./apps/user-service/src/dto/update-endpoint-permission.dto.ts ***!
  \*********************************************************************/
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
exports.UpdateEndpointPermissionDto = void 0;
const mapped_types_1 = __webpack_require__(/*! @nestjs/mapped-types */ "@nestjs/mapped-types");
const create_endpoint_permission_dto_1 = __webpack_require__(/*! ./create-endpoint-permission.dto */ "./apps/user-service/src/dto/create-endpoint-permission.dto.ts");
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class UpdateEndpointPermissionDto extends (0, mapped_types_1.PartialType)(create_endpoint_permission_dto_1.CreateEndpointPermissionDto) {
    method;
    endpoint;
    controller;
    action;
    permissionId;
    description;
    isActive;
}
exports.UpdateEndpointPermissionDto = UpdateEndpointPermissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(10),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(500),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "endpoint", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "controller", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "action", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "permissionId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEndpointPermissionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateEndpointPermissionDto.prototype, "isActive", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/update-permission.dto.ts":
/*!************************************************************!*\
  !*** ./apps/user-service/src/dto/update-permission.dto.ts ***!
  \************************************************************/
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
exports.UpdatePermissionDto = void 0;
const mapped_types_1 = __webpack_require__(/*! @nestjs/mapped-types */ "@nestjs/mapped-types");
const create_permission_dto_1 = __webpack_require__(/*! ./create-permission.dto */ "./apps/user-service/src/dto/create-permission.dto.ts");
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class UpdatePermissionDto extends (0, mapped_types_1.PartialType)(create_permission_dto_1.CreatePermissionDto) {
    name;
    description;
}
exports.UpdatePermissionDto = UpdatePermissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], UpdatePermissionDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdatePermissionDto.prototype, "description", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/update-role.dto.ts":
/*!******************************************************!*\
  !*** ./apps/user-service/src/dto/update-role.dto.ts ***!
  \******************************************************/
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
exports.UpdateRoleDto = void 0;
const mapped_types_1 = __webpack_require__(/*! @nestjs/mapped-types */ "@nestjs/mapped-types");
const create_role_dto_1 = __webpack_require__(/*! ./create-role.dto */ "./apps/user-service/src/dto/create-role.dto.ts");
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class UpdateRoleDto extends (0, mapped_types_1.PartialType)(create_role_dto_1.CreateRoleDto) {
    name;
    description;
}
exports.UpdateRoleDto = UpdateRoleDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], UpdateRoleDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateRoleDto.prototype, "description", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/update-theme.dto.ts":
/*!*******************************************************!*\
  !*** ./apps/user-service/src/dto/update-theme.dto.ts ***!
  \*******************************************************/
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
exports.UpdateThemeDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
class UpdateThemeDto {
    theme;
}
exports.UpdateThemeDto = UpdateThemeDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Theme preference',
        example: 'light',
        enum: ['light', 'dark'],
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Theme is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['light', 'dark'], { message: 'Theme must be either "light" or "dark"' }),
    __metadata("design:type", String)
], UpdateThemeDto.prototype, "theme", void 0);


/***/ }),

/***/ "./apps/user-service/src/dto/update-user.dto.ts":
/*!******************************************************!*\
  !*** ./apps/user-service/src/dto/update-user.dto.ts ***!
  \******************************************************/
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
exports.UpdateUserDto = void 0;
const mapped_types_1 = __webpack_require__(/*! @nestjs/mapped-types */ "@nestjs/mapped-types");
const create_user_dto_1 = __webpack_require__(/*! ./create-user.dto */ "./apps/user-service/src/dto/create-user.dto.ts");
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class UpdateUserDto extends (0, mapped_types_1.PartialType)(create_user_dto_1.CreateUserDto) {
    firstName;
    middleName;
    lastName;
    email;
    mobileNumber;
    password;
}
exports.UpdateUserDto = UpdateUserDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "middleName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "mobileNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "password", void 0);


/***/ }),

/***/ "./apps/user-service/src/entities/endpoint-permission.entity.ts":
/*!**********************************************************************!*\
  !*** ./apps/user-service/src/entities/endpoint-permission.entity.ts ***!
  \**********************************************************************/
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
exports.EndpointPermission = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const permission_entity_1 = __webpack_require__(/*! ./permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
let EndpointPermission = class EndpointPermission {
    id;
    method;
    endpoint;
    controller;
    action;
    permissionId;
    permission;
    description;
    isActive;
    createdAt;
    updatedAt;
};
exports.EndpointPermission = EndpointPermission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], EndpointPermission.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'method', length: 10 }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "method", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'endpoint', length: 500 }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "endpoint", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'controller', length: 255 }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "controller", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'action', length: 255 }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'permission_id' }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "permissionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => permission_entity_1.Permission, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'permission_id' }),
    __metadata("design:type", typeof (_a = typeof permission_entity_1.Permission !== "undefined" && permission_entity_1.Permission) === "function" ? _a : Object)
], EndpointPermission.prototype, "permission", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], EndpointPermission.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], EndpointPermission.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
], EndpointPermission.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", typeof (_c = typeof Date !== "undefined" && Date) === "function" ? _c : Object)
], EndpointPermission.prototype, "updatedAt", void 0);
exports.EndpointPermission = EndpointPermission = __decorate([
    (0, typeorm_1.Entity)({ name: 'endpoint_permissions', schema: 'user' })
], EndpointPermission);


/***/ }),

/***/ "./apps/user-service/src/entities/permission.entity.ts":
/*!*************************************************************!*\
  !*** ./apps/user-service/src/entities/permission.entity.ts ***!
  \*************************************************************/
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
exports.Permission = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const role_entity_1 = __webpack_require__(/*! ./role.entity */ "./apps/user-service/src/entities/role.entity.ts");
const user_entity_1 = __webpack_require__(/*! ./user.entity */ "./apps/user-service/src/entities/user.entity.ts");
let Permission = class Permission {
    id;
    name;
    description;
    roles;
    users;
};
exports.Permission = Permission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Permission.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', unique: true }),
    __metadata("design:type", String)
], Permission.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Permission.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => role_entity_1.Role, role => role.permissions),
    __metadata("design:type", Array)
], Permission.prototype, "roles", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => user_entity_1.User, user => user.permissions),
    __metadata("design:type", Array)
], Permission.prototype, "users", void 0);
exports.Permission = Permission = __decorate([
    (0, typeorm_1.Entity)({ name: 'permissions', schema: 'user' })
], Permission);


/***/ }),

/***/ "./apps/user-service/src/entities/role.entity.ts":
/*!*******************************************************!*\
  !*** ./apps/user-service/src/entities/role.entity.ts ***!
  \*******************************************************/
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
exports.Role = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const permission_entity_1 = __webpack_require__(/*! ./permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
const user_entity_1 = __webpack_require__(/*! ./user.entity */ "./apps/user-service/src/entities/user.entity.ts");
let Role = class Role {
    id;
    name;
    description;
    permissions;
    users;
};
exports.Role = Role;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Role.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', unique: true }),
    __metadata("design:type", String)
], Role.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Role.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => permission_entity_1.Permission, permission => permission.roles),
    (0, typeorm_1.JoinTable)({
        name: 'role_permissions',
        schema: 'user',
        joinColumn: { name: 'role_id' },
        inverseJoinColumn: { name: 'permission_id' }
    }),
    __metadata("design:type", Array)
], Role.prototype, "permissions", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => user_entity_1.User, user => user.roles),
    __metadata("design:type", Array)
], Role.prototype, "users", void 0);
exports.Role = Role = __decorate([
    (0, typeorm_1.Entity)({ name: 'roles', schema: 'user' })
], Role);


/***/ }),

/***/ "./apps/user-service/src/entities/user.entity.ts":
/*!*******************************************************!*\
  !*** ./apps/user-service/src/entities/user.entity.ts ***!
  \*******************************************************/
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
exports.User = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const role_entity_1 = __webpack_require__(/*! ./role.entity */ "./apps/user-service/src/entities/role.entity.ts");
const permission_entity_1 = __webpack_require__(/*! ./permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
let User = class User {
    id;
    firstName;
    middleName;
    lastName;
    fullName;
    password;
    mobileNumber;
    userName;
    email;
    isActive;
    isDeleted;
    isFirstLogin;
    passwordChangedAt;
    oauthProvider;
    oauthId;
    theme;
    roles;
    permissions;
};
exports.User = User;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_name' }),
    __metadata("design:type", String)
], User.prototype, "firstName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'middle_name', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "middleName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_name' }),
    __metadata("design:type", String)
], User.prototype, "lastName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'full_name', nullable: false }),
    __metadata("design:type", String)
], User.prototype, "fullName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'password' }),
    __metadata("design:type", String)
], User.prototype, "password", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'mobile_number', unique: true, nullable: false }),
    __metadata("design:type", String)
], User.prototype, "mobileNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_name', unique: true, nullable: false }),
    __metadata("design:type", String)
], User.prototype, "userName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email', unique: true, nullable: false }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_deleted', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "isDeleted", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_first_login', default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "isFirstLogin", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'password_changed_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", typeof (_a = typeof Date !== "undefined" && Date) === "function" ? _a : Object)
], User.prototype, "passwordChangedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'oauth_provider', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "oauthProvider", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'oauth_id', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "oauthId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'theme', default: 'light' }),
    __metadata("design:type", String)
], User.prototype, "theme", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => role_entity_1.Role, (role) => role.users),
    (0, typeorm_1.JoinTable)({
        name: 'user_roles',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'role_id' },
    }),
    __metadata("design:type", Array)
], User.prototype, "roles", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => permission_entity_1.Permission, (permission) => permission.users),
    (0, typeorm_1.JoinTable)({
        name: 'user_permissions',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'permission_id' },
    }),
    __metadata("design:type", Array)
], User.prototype, "permissions", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)({ name: 'users', schema: 'user' })
], User);


/***/ }),

/***/ "./apps/user-service/src/guard/permission.guard.ts":
/*!*********************************************************!*\
  !*** ./apps/user-service/src/guard/permission.guard.ts ***!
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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PermissionGuard_1;
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.PermissionGuard = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const permission_decorator_1 = __webpack_require__(/*! @app/commons/decorators/permission.decorator */ "./libs/commons/src/decorators/permission.decorator.ts");
const guard_decorator_1 = __webpack_require__(/*! @app/commons/decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts");
let PermissionGuard = PermissionGuard_1 = class PermissionGuard {
    reflector;
    configService;
    tenantConnectionFactory;
    logger = new common_1.Logger(PermissionGuard_1.name);
    constructor(reflector, configService, tenantConnectionFactory) {
        this.reflector = reflector;
        this.configService = configService;
        this.tenantConnectionFactory = tenantConnectionFactory;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const isPublic = this.reflector.getAllAndOverride(guard_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        const user = request.user;
        if (!user || !user.userId) {
            return true;
        }
        const tenantId = request.tenantId;
        if (!tenantId) {
            this.logger.warn('No tenant ID found in request');
            return true;
        }
        if (user.permissions && Array.isArray(user.permissions) && user.permissions.includes('ALL')) {
            return true;
        }
        const requiredPermission = this.reflector.getAllAndOverride(permission_decorator_1.REQUIRE_PERMISSION_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        const requiredPermissions = this.reflector.getAllAndOverride(permission_decorator_1.PERMISSIONS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredPermission && !requiredPermissions) {
            return true;
        }
        try {
            const userPermissions = await this.getUserPermissions(tenantId, user.userId);
            if (userPermissions.includes('ALL')) {
                return true;
            }
            if (requiredPermission) {
                if (!userPermissions.includes(requiredPermission)) {
                    throw new common_1.ForbiddenException(`Access denied. Required permission: ${requiredPermission}`);
                }
                return true;
            }
            if (requiredPermissions && requiredPermissions.length > 0) {
                const hasAnyPermission = requiredPermissions.some(perm => userPermissions.includes(perm));
                if (!hasAnyPermission) {
                    throw new common_1.ForbiddenException(`Access denied. Required one of: ${requiredPermissions.join(', ')}`);
                }
                return true;
            }
            return true;
        }
        catch (error) {
            if (error instanceof common_1.ForbiddenException) {
                throw error;
            }
            this.logger.error(`Error checking permissions: ${error.message}`);
            throw new common_1.ForbiddenException('Unable to verify permissions');
        }
    }
    async getUserPermissions(tenantId, userId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get('DB_SCHEMA_USER') || 'user';
            const allPermissionsResult = await conn.query(`
                -- Permissions from roles
                SELECT DISTINCT p.name
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."role_permissions" rp ON rp.role_id = ur.role_id
                JOIN "${userSchema}"."permissions" p ON p.id = rp.permission_id
                WHERE ur.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                UNION
                
                -- Direct user permissions
                SELECT DISTINCT p.name
                FROM "${userSchema}"."user_permissions" up
                JOIN "${userSchema}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                ORDER BY name
            `, [userId]);
            const permissions = allPermissionsResult.map((row) => row.name);
            if (permissions.includes('ALL')) {
                return ['ALL'];
            }
            return permissions;
        }
        catch (error) {
            this.logger.error(`Error fetching user permissions: ${error.message}`);
            return [];
        }
    }
};
exports.PermissionGuard = PermissionGuard;
exports.PermissionGuard = PermissionGuard = PermissionGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [typeof (_a = typeof core_1.Reflector !== "undefined" && core_1.Reflector) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, Function])
], PermissionGuard);


/***/ }),

/***/ "./apps/user-service/src/main.ts":
/*!***************************************!*\
  !*** ./apps/user-service/src/main.ts ***!
  \***************************************/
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
const user_service_module_1 = __webpack_require__(/*! ./user-service.module */ "./apps/user-service/src/user-service.module.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const bodyParser = __importStar(__webpack_require__(/*! body-parser */ "body-parser"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(user_service_module_1.UserServiceModule);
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
    const port = configService.get('USER_SERVICE_PORT') || 8083;
    const SUPER_ADMIN_TENANT_ID = configService.get('SUPER_ADMIN_TENANT_ID') ||
        configService.get('superAdminTenantId') ||
        '9923a60e-1049-412c-a67c-386157b63ed8';
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Event Core - User Service API')
        .setDescription(`Handles user, role, and permission management. Default Tenant ID: ${SUPER_ADMIN_TENANT_ID}`)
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
        customSiteTitle: 'Event Core - User Service API',
    });
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });
    await app.listen(port);
    console.log(`✅ User service running on http://localhost:${port}`);
    console.log(`📚 Swagger UI available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
}
bootstrap();


/***/ }),

/***/ "./apps/user-service/src/services/endpoint-permission.service.ts":
/*!***********************************************************************!*\
  !*** ./apps/user-service/src/services/endpoint-permission.service.ts ***!
  \***********************************************************************/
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
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.EndpointPermissionService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const endpoint_permission_entity_1 = __webpack_require__(/*! ../entities/endpoint-permission.entity */ "./apps/user-service/src/entities/endpoint-permission.entity.ts");
let EndpointPermissionService = class EndpointPermissionService {
    tenantConnectionFactory;
    configService;
    constructor(tenantConnectionFactory, configService) {
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.configService = configService;
    }
    async create(tenantId, createDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            const existing = await repo.findOne({
                where: {
                    method: createDto.method,
                    endpoint: createDto.endpoint,
                    controller: createDto.controller,
                    action: createDto.action,
                },
            });
            if (existing) {
                throw new common_1.ConflictException(`Endpoint permission mapping already exists for ${createDto.method} ${createDto.endpoint}`);
            }
            const endpointPermission = repo.create(createDto);
            return await repo.save(endpointPermission);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to create endpoint permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findAll(tenantId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            return await repo.find({
                where: { isActive: true },
                relations: ['permission'],
                order: { controller: 'ASC', action: 'ASC' },
            });
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to retrieve endpoint permissions: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findOne(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            const endpointPermission = await repo.findOne({
                where: { id },
                relations: ['permission'],
            });
            if (!endpointPermission) {
                throw new common_1.NotFoundException(`Endpoint permission with ID ${id} not found`);
            }
            return endpointPermission;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to retrieve endpoint permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getRequiredPermission(tenantId, method, endpoint, controller, action) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            const normalizedEndpoint = this.normalizeEndpoint(endpoint);
            const mapping = await repo.findOne({
                where: {
                    method: method.toUpperCase(),
                    controller,
                    action,
                    isActive: true,
                },
                relations: ['permission'],
            });
            if (!mapping) {
                const allMappings = await repo.find({
                    where: {
                        method: method.toUpperCase(),
                        isActive: true,
                    },
                    relations: ['permission'],
                });
                for (const map of allMappings) {
                    if (this.matchesEndpoint(normalizedEndpoint, map.endpoint)) {
                        return map.permission.name;
                    }
                }
            }
            return mapping ? mapping.permission.name : null;
        }
        catch (error) {
            return null;
        }
    }
    async update(tenantId, id, updateDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            const endpointPermission = await repo.findOne({ where: { id } });
            if (!endpointPermission) {
                throw new common_1.NotFoundException(`Endpoint permission with ID ${id} not found`);
            }
            repo.merge(endpointPermission, updateDto);
            return await repo.save(endpointPermission);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to update endpoint permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async remove(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(endpoint_permission_entity_1.EndpointPermission);
            const endpointPermission = await repo.findOne({ where: { id } });
            if (!endpointPermission) {
                throw new common_1.NotFoundException(`Endpoint permission with ID ${id} not found`);
            }
            await repo.remove(endpointPermission);
            return { message: `Endpoint permission with ID ${id} deleted successfully` };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to delete endpoint permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    normalizeEndpoint(endpoint) {
        return endpoint.split('?')[0];
    }
    matchesEndpoint(actual, pattern) {
        const regexPattern = pattern
            .replace(/:[^/]+/g, '[^/]+')
            .replace(/\//g, '\\/');
        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(actual);
    }
};
exports.EndpointPermissionService = EndpointPermissionService;
exports.EndpointPermissionService = EndpointPermissionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [Function, typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], EndpointPermissionService);


/***/ }),

/***/ "./apps/user-service/src/services/permission.service.ts":
/*!**************************************************************!*\
  !*** ./apps/user-service/src/services/permission.service.ts ***!
  \**************************************************************/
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
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.PermissionService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const permission_entity_1 = __webpack_require__(/*! ../entities/permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
let PermissionService = class PermissionService {
    tenantConnectionFactory;
    configService;
    constructor(tenantConnectionFactory, configService) {
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.configService = configService;
    }
    async create(tenantId, createPermissionDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(permission_entity_1.Permission);
            const existing = await repo.findOne({ where: { name: createPermissionDto.name } });
            if (existing) {
                throw new common_1.ConflictException(`Permission with name "${createPermissionDto.name}" already exists`);
            }
            const permission = repo.create(createPermissionDto);
            return await repo.save(permission);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to create permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findAll(tenantId, queryDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(permission_entity_1.Permission);
            const { search, page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC' } = queryDto;
            const skip = (page - 1) * limit;
            const queryBuilder = repo.createQueryBuilder('permission');
            if (search) {
                queryBuilder.where('(permission.name ILIKE :search OR permission.description ILIKE :search)', { search: `%${search}%` });
            }
            const validSortFields = ['name', 'description', 'id'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`permission.${sortField}`, sortOrder);
            const total = await queryBuilder.getCount();
            queryBuilder.skip(skip).take(limit);
            queryBuilder.leftJoinAndSelect('permission.roles', 'roles');
            const permissions = await queryBuilder.getMany();
            return {
                data: permissions,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve permissions: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findOne(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(permission_entity_1.Permission);
            const permission = await repo.findOne({
                where: { id },
                relations: ['roles'],
            });
            if (!permission) {
                throw new common_1.NotFoundException(`Permission with ID ${id} not found`);
            }
            return permission;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async update(tenantId, id, updatePermissionDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(permission_entity_1.Permission);
            const permission = await repo.findOne({ where: { id } });
            if (!permission) {
                throw new common_1.NotFoundException(`Permission with ID ${id} not found`);
            }
            if (updatePermissionDto.name && updatePermissionDto.name !== permission.name) {
                const existing = await repo.findOne({ where: { name: updatePermissionDto.name } });
                if (existing) {
                    throw new common_1.ConflictException(`Permission with name "${updatePermissionDto.name}" already exists`);
                }
            }
            repo.merge(permission, updatePermissionDto);
            return await repo.save(permission);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to update permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async remove(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(permission_entity_1.Permission);
            const permission = await repo.findOne({ where: { id } });
            if (!permission) {
                throw new common_1.NotFoundException(`Permission with ID ${id} not found`);
            }
            await repo.remove(permission);
            return { message: `Permission with ID ${id} deleted successfully` };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to delete permission: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.PermissionService = PermissionService;
exports.PermissionService = PermissionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [Function, typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], PermissionService);


/***/ }),

/***/ "./apps/user-service/src/services/role.service.ts":
/*!********************************************************!*\
  !*** ./apps/user-service/src/services/role.service.ts ***!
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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RoleService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const role_entity_1 = __webpack_require__(/*! ../entities/role.entity */ "./apps/user-service/src/entities/role.entity.ts");
const permission_entity_1 = __webpack_require__(/*! ../entities/permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
let RoleService = class RoleService {
    tenantConnectionFactory;
    configService;
    constructor(tenantConnectionFactory, configService) {
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.configService = configService;
    }
    async create(tenantId, createRoleDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(role_entity_1.Role);
            const existing = await repo.findOne({ where: { name: createRoleDto.name } });
            if (existing) {
                throw new common_1.ConflictException(`Role with name "${createRoleDto.name}" already exists`);
            }
            const role = repo.create(createRoleDto);
            return await repo.save(role);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to create role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findAll(tenantId, queryDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(role_entity_1.Role);
            const { search, page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC' } = queryDto;
            const skip = (page - 1) * limit;
            const queryBuilder = repo.createQueryBuilder('role');
            if (search) {
                queryBuilder.where('(role.name ILIKE :search OR role.description ILIKE :search)', { search: `%${search}%` });
            }
            const validSortFields = ['name', 'description', 'id'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`role.${sortField}`, sortOrder);
            const total = await queryBuilder.getCount();
            queryBuilder.skip(skip).take(limit);
            queryBuilder.leftJoinAndSelect('role.permissions', 'permissions');
            const roles = await queryBuilder.getMany();
            return {
                data: roles,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            };
        }
        catch (error) {
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve roles: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findOne(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(role_entity_1.Role);
            const role = await repo.findOne({
                where: { id },
                relations: ['permissions'],
            });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${id} not found`);
            }
            return role;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async update(tenantId, id, updateRoleDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(role_entity_1.Role);
            const role = await repo.findOne({ where: { id } });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${id} not found`);
            }
            if (updateRoleDto.name && updateRoleDto.name !== role.name) {
                const existing = await repo.findOne({ where: { name: updateRoleDto.name } });
                if (existing) {
                    throw new common_1.ConflictException(`Role with name "${updateRoleDto.name}" already exists`);
                }
            }
            repo.merge(role, updateRoleDto);
            return await repo.save(role);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to update role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async remove(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(role_entity_1.Role);
            const role = await repo.findOne({ where: { id } });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${id} not found`);
            }
            await repo.remove(role);
            return { message: `Role with ID ${id} deleted successfully` };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to delete role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async linkPermission(tenantId, linkDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const roleRepo = conn.getRepository(role_entity_1.Role);
            const permissionRepo = conn.getRepository(permission_entity_1.Permission);
            const role = await roleRepo.findOne({
                where: { id: linkDto.roleId },
                relations: ['permissions'],
            });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${linkDto.roleId} not found`);
            }
            const permission = await permissionRepo.findOne({
                where: { id: linkDto.permissionId },
            });
            if (!permission) {
                throw new common_1.NotFoundException(`Permission with ID ${linkDto.permissionId} not found`);
            }
            const isAlreadyLinked = role.permissions.some(p => p.id === permission.id);
            if (isAlreadyLinked) {
                throw new common_1.ConflictException('Permission is already linked to this role');
            }
            role.permissions.push(permission);
            return await roleRepo.save(role);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to link permission to role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async unlinkPermission(tenantId, linkDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const roleRepo = conn.getRepository(role_entity_1.Role);
            const role = await roleRepo.findOne({
                where: { id: linkDto.roleId },
                relations: ['permissions'],
            });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${linkDto.roleId} not found`);
            }
            role.permissions = role.permissions.filter(p => p.id !== linkDto.permissionId);
            return await roleRepo.save(role);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to unlink permission from role: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.RoleService = RoleService;
exports.RoleService = RoleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [Function, typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], RoleService);


/***/ }),

/***/ "./apps/user-service/src/services/user.service.ts":
/*!********************************************************!*\
  !*** ./apps/user-service/src/services/user.service.ts ***!
  \********************************************************/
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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.UserService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const user_entity_1 = __webpack_require__(/*! ../entities/user.entity */ "./apps/user-service/src/entities/user.entity.ts");
const role_entity_1 = __webpack_require__(/*! ../entities/role.entity */ "./apps/user-service/src/entities/role.entity.ts");
const permission_entity_1 = __webpack_require__(/*! ../entities/permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const bcrypt = __importStar(__webpack_require__(/*! bcrypt */ "bcrypt"));
let UserService = class UserService {
    tenantConnectionFactory;
    configService;
    constructor(tenantConnectionFactory, configService) {
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.configService = configService;
    }
    async findAll(tenantId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const users = await repo.find({
                where: { isDeleted: false },
                relations: ['roles', 'permissions'],
            });
            return users.map(u => ({
                ...u, password: '****',
            }));
        }
        catch (error) {
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve users: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findOne(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const user = await repo.findOne({
                where: { id },
                relations: ['roles', 'permissions'],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            user.password = "****";
            return user;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async create(tenantId, data, assignStaffRole = false) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const roleRepo = conn.getRepository(role_entity_1.Role);
            if (data.password) {
                data.password = await bcrypt.hash(data.password, 10);
            }
            const userData = {
                ...data,
                theme: data.theme || 'light',
            };
            const user = userRepo.create(userData);
            const savedUser = await userRepo.save(user);
            if (assignStaffRole) {
                const staffRole = await roleRepo.findOne({ where: { name: 'STAFF' } });
                if (staffRole) {
                    savedUser.roles = [staffRole];
                    await userRepo.save(savedUser);
                }
            }
            savedUser.password = "****";
            return savedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            if (error.code === '23505') {
                throw new common_1.HttpException('User with this email, username, or mobile number already exists', common_1.HttpStatus.CONFLICT);
            }
            throw new common_1.HttpException(`Failed to create user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async update(tenantId, id, data) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const user = await repo.findOne({ where: { id } });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            repo.merge(user, data);
            const updatedUser = await repo.save(user);
            updatedUser.password = "****";
            return updatedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            if (error.code === '23505') {
                throw new common_1.HttpException('User with this email, username, or mobile number already exists', common_1.HttpStatus.CONFLICT);
            }
            throw new common_1.HttpException(`Failed to update user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async remove(tenantId, id) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const user = await repo.findOne({ where: { id } });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            await repo.remove(user);
            return { message: `User with ID ${id} deleted successfully` };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to delete user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async findOneByEmail(tenantId, email, includeRelations = true) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const user = await repo.findOne({
                where: { email },
                relations: includeRelations ? ['roles', 'permissions'] : [],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with email ${email} not found`);
            }
            if (!user.isActive) {
                throw new common_1.HttpException('User account is inactive', common_1.HttpStatus.FORBIDDEN);
            }
            if (user.isDeleted) {
                throw new common_1.HttpException('User account has been deleted', common_1.HttpStatus.GONE);
            }
            return user;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to retrieve user by email: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async linkRole(tenantId, userId, roleId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get('DB_SCHEMA_USER') || 'user';
            const userRepo = conn.getRepository(user_entity_1.User);
            const roleRepo = conn.getRepository(role_entity_1.Role);
            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found`);
            }
            const role = await roleRepo.findOne({ where: { id: roleId } });
            if (!role) {
                throw new common_1.NotFoundException(`Role with ID ${roleId} not found`);
            }
            const isAlreadyLinked = user.roles?.some(r => r.id === role.id);
            if (isAlreadyLinked) {
                throw new common_1.HttpException('Role is already linked to this user', common_1.HttpStatus.CONFLICT);
            }
            const rolePermissions = await conn.query(`
                SELECT COUNT(*) as count
                FROM "${userSchema}"."role_permissions"
                WHERE role_id = $1
            `, [roleId]);
            if (parseInt(rolePermissions[0]?.count || '0') === 0) {
                throw new common_1.HttpException(`Role "${role.name}" must have at least one permission before it can be assigned to users`, common_1.HttpStatus.BAD_REQUEST);
            }
            if (!user.roles) {
                user.roles = [];
            }
            user.roles.push(role);
            await userRepo.save(user);
            await conn.query(`
                INSERT INTO "${userSchema}"."user_permissions" ("user_id", "permission_id")
                SELECT $1, rp.permission_id
                FROM "${userSchema}"."role_permissions" rp
                WHERE rp.role_id = $2
                AND NOT EXISTS (
                    SELECT 1
                    FROM "${userSchema}"."user_permissions" up
                    WHERE up.user_id = $1 AND up.permission_id = rp.permission_id
                )
            `, [userId, roleId]);
            const updatedUser = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });
            if (!updatedUser) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found after role assignment`);
            }
            updatedUser.password = '****';
            return updatedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to link role to user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async unlinkRole(tenantId, userId, roleId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found`);
            }
            if (!user.roles) {
                user.roles = [];
            }
            user.roles = user.roles.filter(r => r.id !== roleId);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to unlink role from user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async linkPermission(tenantId, userId, permissionId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const permissionRepo = conn.getRepository(permission_entity_1.Permission);
            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['permissions'],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found`);
            }
            const permission = await permissionRepo.findOne({ where: { id: permissionId } });
            if (!permission) {
                throw new common_1.NotFoundException(`Permission with ID ${permissionId} not found`);
            }
            const isAlreadyLinked = user.permissions?.some(p => p.id === permission.id);
            if (isAlreadyLinked) {
                throw new common_1.HttpException('Permission is already linked to this user', common_1.HttpStatus.CONFLICT);
            }
            if (!user.permissions) {
                user.permissions = [];
            }
            user.permissions.push(permission);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to link permission to user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async unlinkPermission(tenantId, userId, permissionId) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['permissions'],
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found`);
            }
            if (!user.permissions) {
                user.permissions = [];
            }
            user.permissions = user.permissions.filter(p => p.id !== permissionId);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to unlink permission from user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async signup(tenantId, signupDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const roleRepo = conn.getRepository(role_entity_1.Role);
            const existingUser = await userRepo.findOne({
                where: [
                    { email: signupDto.email },
                    { userName: signupDto.userName },
                    { mobileNumber: signupDto.mobileNumber },
                ],
            });
            if (existingUser) {
                throw new common_1.HttpException('User with this email, username, or mobile number already exists', common_1.HttpStatus.CONFLICT);
            }
            const hashedPassword = await bcrypt.hash(signupDto.password, 10);
            const user = userRepo.create({
                firstName: signupDto.firstName,
                middleName: signupDto.middleName || undefined,
                lastName: signupDto.lastName,
                fullName: `${signupDto.firstName} ${signupDto.middleName || ''} ${signupDto.lastName}`.trim(),
                email: signupDto.email,
                password: hashedPassword,
                mobileNumber: signupDto.mobileNumber,
                userName: signupDto.userName,
                isActive: true,
                isDeleted: false,
                isFirstLogin: false,
                oauthProvider: undefined,
                theme: 'light',
            });
            const savedUser = await userRepo.save(user);
            const buyerRole = await roleRepo.findOne({ where: { name: 'BUYER' } });
            if (buyerRole) {
                savedUser.roles = [buyerRole];
                await userRepo.save(savedUser);
            }
            savedUser.password = '****';
            return savedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.code === '23505') {
                throw new common_1.HttpException('User with this email, username, or mobile number already exists', common_1.HttpStatus.CONFLICT);
            }
            throw new common_1.HttpException(`Failed to signup user: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async oauthSignup(tenantId, oauthDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(user_entity_1.User);
            const roleRepo = conn.getRepository(role_entity_1.Role);
            const existingUser = await userRepo.findOne({
                where: [
                    { oauthId: oauthDto.oauthId, oauthProvider: oauthDto.provider },
                    { email: oauthDto.email },
                ],
            });
            if (existingUser) {
                if (!existingUser.oauthId) {
                    existingUser.oauthId = oauthDto.oauthId;
                    existingUser.oauthProvider = oauthDto.provider;
                    await userRepo.save(existingUser);
                }
                existingUser.password = '****';
                return existingUser;
            }
            const userName = oauthDto.userName ||
                `${oauthDto.firstName.toLowerCase()}_${oauthDto.lastName.toLowerCase()}_${Date.now()}`;
            const user = userRepo.create({
                firstName: oauthDto.firstName,
                middleName: oauthDto.middleName || undefined,
                lastName: oauthDto.lastName,
                fullName: `${oauthDto.firstName} ${oauthDto.middleName || ''} ${oauthDto.lastName}`.trim(),
                email: oauthDto.email,
                password: '',
                mobileNumber: oauthDto.mobileNumber || `oauth_${oauthDto.oauthId}`,
                userName: userName,
                isActive: true,
                isDeleted: false,
                isFirstLogin: false,
                oauthProvider: oauthDto.provider,
                oauthId: oauthDto.oauthId,
                theme: 'light',
            });
            const savedUser = await userRepo.save(user);
            const buyerRole = await roleRepo.findOne({ where: { name: 'BUYER' } });
            if (buyerRole) {
                savedUser.roles = [buyerRole];
                await userRepo.save(savedUser);
            }
            savedUser.password = '****';
            return savedUser;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.code === '23505') {
                throw new common_1.HttpException('User with this email or username already exists', common_1.HttpStatus.CONFLICT);
            }
            throw new common_1.HttpException(`Failed to signup user via OAuth: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async updateTheme(tenantId, userId, updateThemeDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(user_entity_1.User);
            const user = await repo.findOne({
                where: { id: userId },
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${userId} not found`);
            }
            user.theme = updateThemeDto.theme;
            const updatedUser = await repo.save(user);
            updatedUser.password = "****";
            return {
                ...updatedUser,
                message: 'Theme updated successfully',
            };
        }
        catch (error) {
            if (error instanceof common_1.HttpException || error instanceof common_1.NotFoundException) {
                throw error;
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Failed to update theme: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [Function, typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], UserService);


/***/ }),

/***/ "./apps/user-service/src/tenant/tenant-database.provider.ts":
/*!******************************************************************!*\
  !*** ./apps/user-service/src/tenant/tenant-database.provider.ts ***!
  \******************************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.createTenantConnection = void 0;
exports.closeAllConnections = closeAllConnections;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const user_entity_1 = __webpack_require__(/*! ../entities/user.entity */ "./apps/user-service/src/entities/user.entity.ts");
const role_entity_1 = __webpack_require__(/*! ../entities/role.entity */ "./apps/user-service/src/entities/role.entity.ts");
const permission_entity_1 = __webpack_require__(/*! ../entities/permission.entity */ "./apps/user-service/src/entities/permission.entity.ts");
const endpoint_permission_entity_1 = __webpack_require__(/*! ../entities/endpoint-permission.entity */ "./apps/user-service/src/entities/endpoint-permission.entity.ts");
const tenantConnections = new Map();
let masterConnection = null;
const createTenantConnection = (configService) => {
    return async (tenantId, schema = 'admin') => {
        const cacheKey = `${tenantId}-${schema}`;
        if (tenantConnections.has(cacheKey)) {
            const existing = tenantConnections.get(cacheKey);
            if (!existing.isInitialized)
                await existing.initialize();
            return existing;
        }
        const superAdminTenantId = configService.get('SUPER_ADMIN_TENANT_ID') ||
            configService.get('superAdminTenantId') ||
            '9923a60e-1049-412c-a67c-386157b63ed8';
        if (tenantId === superAdminTenantId) {
            const masterConn = await getMasterConnection(configService);
            const userSchema = configService.get('DB_SCHEMA_USER') || 'user';
            const options = {
                type: 'postgres',
                host: configService.get('DB_HOST', { infer: true }),
                port: parseInt(configService.get('DB_PORT', { infer: true })),
                username: configService.get('DB_USERNAME', { infer: true }),
                password: configService.get('DB_PASSWORD', { infer: true }),
                database: configService.get('DB_NAME', { infer: true }),
                schema: schema === 'user' ? userSchema : schema,
                entities: [user_entity_1.User, role_entity_1.Role, permission_entity_1.Permission, endpoint_permission_entity_1.EndpointPermission],
                synchronize: false,
            };
            const dataSource = new typeorm_1.DataSource(options);
            if (schema === 'user' && userSchema && userSchema !== 'public') {
                const tempConn = new typeorm_1.DataSource({
                    ...options,
                    entities: [],
                });
                await tempConn.initialize();
                await tempConn.query(`CREATE SCHEMA IF NOT EXISTS "${userSchema}"`);
                await tempConn.destroy();
            }
            await dataSource.initialize();
            try {
                const themeColumnExists = await dataSource.query(`
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = $1 
                AND table_name = 'users' 
                AND column_name = 'theme';
            `, [userSchema]);
                if (themeColumnExists.length === 0) {
                    console.log(`📝 Adding theme column to "${userSchema}"."users" table...`);
                    await dataSource.query(`
                    ALTER TABLE "${userSchema}"."users" 
                    ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                `);
                    console.log(`✅ Theme column added successfully`);
                    await dataSource.query(`
                    UPDATE "${userSchema}"."users" 
                    SET theme = 'light' 
                    WHERE theme IS NULL OR theme = '';
                `);
                }
            }
            catch (error) {
                if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                    console.log(`ℹ️  Theme column check: ${error.message}`);
                }
            }
            try {
                const tableExists = await dataSource.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = $1 
                    AND table_name = 'permissions'
                );
            `, [userSchema]);
                if (tableExists[0]?.exists) {
                    try {
                        await dataSource.query(`
                        ALTER TABLE "${userSchema}"."permissions" 
                        DROP CONSTRAINT IF EXISTS permissions_name_not_null;
                    `);
                    }
                    catch (e) {
                    }
                    const deleteResult = await dataSource.query(`
                    DELETE FROM "${userSchema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(COALESCE(name, '')) = '';
                `);
                    if (deleteResult && deleteResult.length > 0) {
                        console.log(`🧹 Cleaned up ${deleteResult.length} invalid permissions`);
                    }
                    await dataSource.query(`
                    DELETE FROM "${userSchema}"."user_permissions" 
                    WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                `);
                    await dataSource.query(`
                    DELETE FROM "${userSchema}"."role_permissions" 
                    WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                `);
                    try {
                        await dataSource.query(`
                        ALTER TABLE "${userSchema}"."permissions" 
                        ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
                    `);
                    }
                    catch (e) {
                        if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                            console.log(`ℹ️  Constraint already exists or table is empty`);
                        }
                    }
                }
            }
            catch (e) {
                console.log(`ℹ️  Cleanup skipped: ${e.message}`);
            }
            tenantConnections.set(cacheKey, dataSource);
            return dataSource;
        }
        const tenantInfo = await getTenantInfoFromMasterDB(tenantId, configService);
        if (!tenantInfo) {
            throw new Error(`Tenant with ID ${tenantId} not found in master database`);
        }
        const options = {
            type: 'postgres',
            host: configService.get('DB_HOST', { infer: true }),
            port: parseInt(configService.get('DB_PORT', { infer: true })),
            username: tenantInfo.db_username,
            password: tenantInfo.db_password,
            database: tenantInfo.db_name,
            schema,
            entities: [user_entity_1.User, role_entity_1.Role, permission_entity_1.Permission, endpoint_permission_entity_1.EndpointPermission],
            synchronize: false,
        };
        try {
            const dataSource = new typeorm_1.DataSource(options);
            const userSchema = configService.get('DB_SCHEMA_USER');
            if (userSchema && userSchema !== 'public') {
                const tempConn = new typeorm_1.DataSource({
                    ...options,
                    entities: [],
                });
                await tempConn.initialize();
                await tempConn.query(`CREATE SCHEMA IF NOT EXISTS "${userSchema}"`);
                await tempConn.destroy();
            }
            await dataSource.initialize();
            try {
                const userSchema = configService.get('DB_SCHEMA_USER') || 'user';
                const themeColumnExists = await dataSource.query(`
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_schema = $1 
                    AND table_name = 'users' 
                    AND column_name = 'theme';
                `, [userSchema]);
                if (themeColumnExists.length === 0) {
                    console.log(`📝 Adding theme column to "${userSchema}"."users" table for tenant ${tenantId}...`);
                    await dataSource.query(`
                        ALTER TABLE "${userSchema}"."users" 
                        ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
                    `);
                    console.log(`✅ Theme column added successfully for tenant ${tenantId}`);
                    await dataSource.query(`
                        UPDATE "${userSchema}"."users" 
                        SET theme = 'light' 
                        WHERE theme IS NULL OR theme = '';
                    `);
                }
            }
            catch (error) {
                if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
                    console.log(`ℹ️  Theme column check for tenant ${tenantId}: ${error.message}`);
                }
            }
            try {
                const tableExists = await dataSource.query(`
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = $1 
                        AND table_name = 'permissions'
                    );
                `, [userSchema]);
                if (tableExists[0]?.exists) {
                    try {
                        await dataSource.query(`
                            ALTER TABLE "${userSchema}"."permissions" 
                            DROP CONSTRAINT IF EXISTS permissions_name_not_null;
                        `);
                    }
                    catch (e) {
                    }
                    const deleteResult = await dataSource.query(`
                        DELETE FROM "${userSchema}"."permissions" 
                        WHERE name IS NULL OR name = '' OR TRIM(COALESCE(name, '')) = '';
                    `);
                    if (deleteResult && deleteResult.length > 0) {
                        console.log(`🧹 Cleaned up ${deleteResult.length} invalid permissions from tenant ${tenantId}`);
                    }
                    await dataSource.query(`
                        DELETE FROM "${userSchema}"."user_permissions" 
                        WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                    `);
                    await dataSource.query(`
                        DELETE FROM "${userSchema}"."role_permissions" 
                        WHERE permission_id NOT IN (SELECT id FROM "${userSchema}"."permissions");
                    `);
                    try {
                        await dataSource.query(`
                            ALTER TABLE "${userSchema}"."permissions" 
                            ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
                        `);
                    }
                    catch (e) {
                        if (!e.message.includes('already exists') && !e.message.includes('duplicate')) {
                            console.log(`ℹ️  Constraint already exists or table is empty`);
                        }
                    }
                }
            }
            catch (e) {
                console.log(`ℹ️  Cleanup skipped for tenant ${tenantId}: ${e.message}`);
            }
            tenantConnections.set(cacheKey, dataSource);
            return dataSource;
        }
        catch (error) {
            throw new Error(`Failed to connect to tenant database ${tenantInfo.db_name}: ${error.message}`);
        }
    };
};
exports.createTenantConnection = createTenantConnection;
async function closeAllConnections() {
    const logger = console;
    logger.log('🔄 Closing all tenant database connections...');
    let closedCount = 0;
    for (const [key, connection] of tenantConnections.entries()) {
        try {
            if (connection && connection.isInitialized) {
                await connection.destroy();
                closedCount++;
                logger.log(`✅ Closed tenant connection: ${key}`);
            }
        }
        catch (error) {
            logger.error(`❌ Error closing tenant connection ${key}: ${error.message}`);
        }
    }
    tenantConnections.clear();
    if (masterConnection && masterConnection.isInitialized) {
        try {
            await masterConnection.destroy();
            masterConnection = null;
            logger.log('✅ Closed master database connection');
        }
        catch (error) {
            logger.error(`❌ Error closing master connection: ${error.message}`);
        }
    }
    logger.log(`✅ Closed ${closedCount} tenant connection(s) and master connection`);
}
async function getMasterConnection(configService) {
    if (masterConnection && masterConnection.isInitialized)
        return masterConnection;
    const options = {
        type: configService.get('DB_TYPE', { infer: true }),
        host: configService.get('DB_HOST', { infer: true }),
        port: parseInt(configService.get('DB_PORT', { infer: true })),
        username: configService.get('DB_USERNAME', { infer: true }),
        password: configService.get('DB_PASSWORD', { infer: true }),
        database: configService.get('DB_NAME', { infer: true }),
        schema: configService.get('DB_SCHEMA_ADMIN', { infer: true }),
        entities: [],
    };
    masterConnection = new typeorm_1.DataSource(options);
    await masterConnection.initialize();
    return masterConnection;
}
async function getTenantInfoFromMasterDB(tenantId, configService) {
    const masterConn = await getMasterConnection(configService);
    const result = await masterConn.query(`SELECT db_name, db_username, db_password, schemas, status, is_deleted
                                           FROM admin.tenants
                                           WHERE id = $1`, [tenantId]);
    if (result.length === 0)
        return null;
    const tenant = result[0];
    if (tenant.is_deleted === true) {
        throw new Error(`Tenant has been deleted. Please contact administrator.`);
    }
    if (tenant.status !== 'ACTIVE') {
        throw new Error(`Tenant is suspended (status: ${tenant.status}). Please contact administrator.`);
    }
    return {
        db_name: tenant.db_name,
        db_username: tenant.db_username,
        db_password: tenant.db_password,
        schemas: tenant.schemas,
        status: tenant.status,
    };
}


/***/ }),

/***/ "./apps/user-service/src/user-service.module.ts":
/*!******************************************************!*\
  !*** ./apps/user-service/src/user-service.module.ts ***!
  \******************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.UserServiceModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const configuration_1 = __importDefault(__webpack_require__(/*! @app/commons/config/configuration */ "./libs/commons/src/config/configuration.ts"));
const user_controller_1 = __webpack_require__(/*! ./controllers/user.controller */ "./apps/user-service/src/controllers/user.controller.ts");
const role_controller_1 = __webpack_require__(/*! ./controllers/role.controller */ "./apps/user-service/src/controllers/role.controller.ts");
const permission_controller_1 = __webpack_require__(/*! ./controllers/permission.controller */ "./apps/user-service/src/controllers/permission.controller.ts");
const endpoint_permission_controller_1 = __webpack_require__(/*! ./controllers/endpoint-permission.controller */ "./apps/user-service/src/controllers/endpoint-permission.controller.ts");
const user_service_1 = __webpack_require__(/*! ./services/user.service */ "./apps/user-service/src/services/user.service.ts");
const role_service_1 = __webpack_require__(/*! ./services/role.service */ "./apps/user-service/src/services/role.service.ts");
const permission_service_1 = __webpack_require__(/*! ./services/permission.service */ "./apps/user-service/src/services/permission.service.ts");
const endpoint_permission_service_1 = __webpack_require__(/*! ./services/endpoint-permission.service */ "./apps/user-service/src/services/endpoint-permission.service.ts");
const tenant_database_provider_1 = __webpack_require__(/*! ./tenant/tenant-database.provider */ "./apps/user-service/src/tenant/tenant-database.provider.ts");
const tenant_middleware_1 = __webpack_require__(/*! @app/commons/middleware/tenant.middleware */ "./libs/commons/src/middleware/tenant.middleware.ts");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const jwt_auth_guard_1 = __webpack_require__(/*! @app/commons/guard/jwt.auth.guard */ "./libs/commons/src/guard/jwt.auth.guard.ts");
const permission_guard_1 = __webpack_require__(/*! ./guard/permission.guard */ "./apps/user-service/src/guard/permission.guard.ts");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
let UserServiceModule = class UserServiceModule {
    logger = console;
    configure(consumer) {
        consumer
            .apply(tenant_middleware_1.TenantMiddleware)
            .forRoutes('users', 'roles', 'permissions', 'endpoint-permissions');
    }
    async onApplicationShutdown(signal) {
        this.logger.log(`🔄 User Service shutting down${signal ? ` (signal: ${signal})` : ''}...`);
        await (0, tenant_database_provider_1.closeAllConnections)();
        this.logger.log('✅ User Service shutdown completed');
    }
};
exports.UserServiceModule = UserServiceModule;
exports.UserServiceModule = UserServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule.forRoot({
                isGlobal: true, load: [configuration_1.default], envFilePath: '.env',
            }), jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule], inject: [config_1.ConfigService], useFactory: (config) => ({
                    secret: config.get('JWT_SECRET') || 'your-secret-key',
                    signOptions: { expiresIn: (config.get('JWT_EXPIRES_IN') || '1h') },
                }),
            }),],
        controllers: [user_controller_1.UserController, role_controller_1.RoleController, permission_controller_1.PermissionController, endpoint_permission_controller_1.EndpointPermissionController],
        providers: [
            user_service_1.UserService,
            role_service_1.RoleService,
            permission_service_1.PermissionService,
            endpoint_permission_service_1.EndpointPermissionService,
            {
                provide: 'TENANT_CONNECTION_FACTORY',
                useFactory: (configService) => (0, tenant_database_provider_1.createTenantConnection)(configService),
                inject: [config_1.ConfigService],
            },
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: permission_guard_1.PermissionGuard,
            },
        ],
    })
], UserServiceModule);


/***/ }),

/***/ "./libs/commons/src/config/configuration.ts":
/*!**************************************************!*\
  !*** ./libs/commons/src/config/configuration.ts ***!
  \**************************************************/
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports["default"] = () => ({
    db: {
        type: process.env.DB_TYPE || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'abcd1234',
        name: process.env.DB_NAME || 'eventra_main',
    }, jwt: {
        secret: process.env.JWT_SECRET, expiration: process.env.JWT_EXPIRATION,
    }, ports: {
        admin: process.env.ADMIN_PORT, auth: process.env.AUTH_PORT,
    },
    superAdminTenantId: process.env.SUPER_ADMIN_TENANT_ID || '9923a60e-1049-412c-a67c-386157b63ed8',
});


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

/***/ "@nestjs/swagger":
/*!**********************************!*\
  !*** external "@nestjs/swagger" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("@nestjs/swagger");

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

/***/ "typeorm":
/*!**************************!*\
  !*** external "typeorm" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("typeorm");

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
/******/ 	var __webpack_exports__ = __webpack_require__("./apps/user-service/src/main.ts");
/******/ 	
/******/ })()
;