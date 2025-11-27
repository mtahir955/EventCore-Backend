/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./apps/auth-service/src/auth-service.module.ts":
/*!******************************************************!*\
  !*** ./apps/auth-service/src/auth-service.module.ts ***!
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
exports.AuthServiceModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const configuration_1 = __importDefault(__webpack_require__(/*! @app/commons/config/configuration */ "./libs/commons/src/config/configuration.ts"));
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const axios_1 = __webpack_require__(/*! @nestjs/axios */ "@nestjs/axios");
const tenant_database_provider_1 = __webpack_require__(/*! ./tenant/tenant-database.provider */ "./apps/auth-service/src/tenant/tenant-database.provider.ts");
const auth_controller_1 = __webpack_require__(/*! ./controllers/auth.controller */ "./apps/auth-service/src/controllers/auth.controller.ts");
const auth_service_1 = __webpack_require__(/*! ./services/auth.service */ "./apps/auth-service/src/services/auth.service.ts");
const tenant_middleware_1 = __webpack_require__(/*! @app/commons/middleware/tenant.middleware */ "./libs/commons/src/middleware/tenant.middleware.ts");
const jwt_auth_guard_1 = __webpack_require__(/*! @app/commons/guard/jwt.auth.guard */ "./libs/commons/src/guard/jwt.auth.guard.ts");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
let AuthServiceModule = class AuthServiceModule {
    configure(consumer) {
        consumer
            .apply(tenant_middleware_1.TenantMiddleware)
            .forRoutes('auth');
    }
};
exports.AuthServiceModule = AuthServiceModule;
exports.AuthServiceModule = AuthServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule.forRoot({
                isGlobal: true, load: [configuration_1.default], envFilePath: '.env',
            }), axios_1.HttpModule, jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule], inject: [config_1.ConfigService], useFactory: (config) => ({
                    secret: config.get('JWT_SECRET'),
                    signOptions: { expiresIn: config.get('JWT_EXPIRES_IN') || '1h' },
                }),
            }),], controllers: [auth_controller_1.AuthController], providers: [auth_service_1.AuthService, {
                provide: 'TENANT_CONNECTION_FACTORY',
                useFactory: (configService) => (0, tenant_database_provider_1.createTenantConnection)(configService),
                inject: [config_1.ConfigService],
            }, {
                provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard,
            },],
    })
], AuthServiceModule);


/***/ }),

/***/ "./apps/auth-service/src/controllers/auth.controller.ts":
/*!**************************************************************!*\
  !*** ./apps/auth-service/src/controllers/auth.controller.ts ***!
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
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AuthController = void 0;
const auth_service_1 = __webpack_require__(/*! ../services/auth.service */ "./apps/auth-service/src/services/auth.service.ts");
const login_dto_1 = __webpack_require__(/*! ../dto/login.dto */ "./apps/auth-service/src/dto/login.dto.ts");
const change_password_dto_1 = __webpack_require__(/*! ../dto/change-password.dto */ "./apps/auth-service/src/dto/change-password.dto.ts");
const signup_dto_1 = __webpack_require__(/*! ../dto/signup.dto */ "./apps/auth-service/src/dto/signup.dto.ts");
const oauth_signup_dto_1 = __webpack_require__(/*! ../dto/oauth-signup.dto */ "./apps/auth-service/src/dto/oauth-signup.dto.ts");
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const guard_decorator_1 = __webpack_require__(/*! @app/commons/decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    async login(req, loginDto) {
        const tenantId = req.tenantId;
        try {
            const user = await this.authService.validateUser(tenantId, loginDto);
            return await this.authService.login(user, tenantId);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('Login failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async signup(req, signupDto) {
        const tenantId = req.tenantId;
        try {
            return await this.authService.signup(tenantId, signupDto);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('Signup failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async oauthSignup(req, oauthDto) {
        const tenantId = req.tenantId;
        try {
            return await this.authService.oauthSignup(tenantId, oauthDto);
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('OAuth signup failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async changePassword(req, changePasswordDto) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        if (!userId) {
            throw new common_1.HttpException('User not authenticated', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            const result = await this.authService.changePassword(tenantId, userId, changePasswordDto.currentPassword, changePasswordDto.newPassword);
            return {
                message: 'Password changed successfully. Please login again with your new password.',
                sessionsRevoked: result.sessionsRevoked,
            };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('Password change failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async logout(req) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!userId || !token) {
            throw new common_1.HttpException('User not authenticated', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            await this.authService.logout(tenantId, userId, token);
            return { message: 'Logged out successfully' };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('Logout failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async logoutAllDevices(req) {
        const tenantId = req.tenantId;
        const userId = req.user?.userId || req.user?.sub;
        if (!userId) {
            throw new common_1.HttpException('User not authenticated', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            const result = await this.authService.logoutAllDevices(tenantId, userId);
            return {
                message: 'Logged out from all devices',
                sessionsRevoked: result.sessionsRevoked,
            };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException('Logout failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Post)('login'),
    (0, swagger_1.ApiOperation)({
        summary: 'User login',
        description: 'Authenticate a user and receive an access token with roles and permissions. Follows OAuth2/OIDC standards.'
    }),
    (0, swagger_1.ApiBody)({ type: login_dto_1.LoginDto }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Login successful. Returns OAuth2-compliant token response with user info, roles, and permissions.',
        schema: {
            type: 'object',
            properties: {
                access_token: { type: 'string', description: 'JWT access token (OAuth2 standard)' },
                token_type: { type: 'string', example: 'Bearer', description: 'Token type (OAuth2 standard)' },
                expires_in: { type: 'number', description: 'Token expiration time in seconds (OAuth2 standard)' },
                scope: { type: 'string', description: 'OAuth2 scope - space-separated list of permissions' },
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        email: { type: 'string' },
                        userName: { type: 'string' },
                        fullName: { type: 'string' },
                        firstName: { type: 'string' },
                        middleName: { type: 'string', nullable: true },
                        lastName: { type: 'string' },
                        mobileNumber: { type: 'string' },
                        isActive: { type: 'boolean' },
                    }
                },
                roles: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', format: 'uuid' },
                            name: { type: 'string' },
                            description: { type: 'string', nullable: true },
                        }
                    },
                    description: 'User roles with descriptions'
                },
                permissions: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string' },
                        }
                    },
                    description: 'User permissions (from roles and direct assignments)'
                },
            }
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - missing email or password' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized - invalid email or password' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - tenant is suspended or user account is inactive' }),
    (0, swagger_1.ApiResponse)({ status: 410, description: 'Gone - user account has been deleted' }),
    (0, swagger_1.ApiResponse)({ status: 503, description: 'Service unavailable - user service is down' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_b = typeof login_dto_1.LoginDto !== "undefined" && login_dto_1.LoginDto) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Post)('signup'),
    (0, swagger_1.ApiOperation)({ summary: 'Signup new BUYER user with email/password' }),
    (0, swagger_1.ApiBody)({ type: signup_dto_1.SignupDto }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User signed up and logged in successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - validation error' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'User already exists' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_c = typeof signup_dto_1.SignupDto !== "undefined" && signup_dto_1.SignupDto) === "function" ? _c : Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signup", null);
__decorate([
    (0, guard_decorator_1.Public)(),
    (0, common_1.Post)('oauth-signup'),
    (0, swagger_1.ApiOperation)({ summary: 'Signup new BUYER user with OAuth (Google/Apple)' }),
    (0, swagger_1.ApiBody)({ type: oauth_signup_dto_1.OAuthSignupDto }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User signed up via OAuth and logged in successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - validation error' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'User already exists' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_d = typeof oauth_signup_dto_1.OAuthSignupDto !== "undefined" && oauth_signup_dto_1.OAuthSignupDto) === "function" ? _d : Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "oauthSignup", null);
__decorate([
    (0, common_1.Put)('change-password'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Change password',
        description: 'Change user password. Requires current password verification. All previous sessions will be revoked for security.'
    }),
    (0, swagger_1.ApiBody)({ type: change_password_dto_1.ChangePasswordDto }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Password changed successfully. All previous sessions have been revoked.',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Password changed successfully' },
                sessionsRevoked: { type: 'number', description: 'Number of sessions that were revoked' },
            }
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - password validation failed or new password same as current' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized - invalid current password' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'User not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, typeof (_e = typeof change_password_dto_1.ChangePasswordDto !== "undefined" && change_password_dto_1.ChangePasswordDto) === "function" ? _e : Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Post)('logout'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Logout current session',
        description: 'Invalidate the current access token'
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Logged out successfully' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Post)('logout-all'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Logout from all devices',
        description: 'Invalidate all active sessions for the user'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Logged out from all devices',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Logged out from all devices' },
                sessionsRevoked: { type: 'number', description: 'Number of sessions that were revoked' },
            }
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logoutAllDevices", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Authentication'),
    (0, swagger_1.ApiHeader)({
        name: 'X-Tenant-ID',
        description: 'Tenant ID (optional - defaults to Super Admin Tenant ID: 9923a60e-1049-412c-a67c-386157b63ed8)',
        required: false,
    }),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [typeof (_a = typeof auth_service_1.AuthService !== "undefined" && auth_service_1.AuthService) === "function" ? _a : Object])
], AuthController);


/***/ }),

/***/ "./apps/auth-service/src/dto/change-password.dto.ts":
/*!**********************************************************!*\
  !*** ./apps/auth-service/src/dto/change-password.dto.ts ***!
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
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ChangePasswordDto = exports.MatchPasswordsConstraint = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
let MatchPasswordsConstraint = class MatchPasswordsConstraint {
    validate(confirmPassword, args) {
        const object = args.object;
        return confirmPassword === object.newPassword;
    }
    defaultMessage() {
        return 'New password and confirm password do not match';
    }
};
exports.MatchPasswordsConstraint = MatchPasswordsConstraint;
exports.MatchPasswordsConstraint = MatchPasswordsConstraint = __decorate([
    (0, class_validator_1.ValidatorConstraint)({ name: 'MatchPasswords', async: false })
], MatchPasswordsConstraint);
class ChangePasswordDto {
    currentPassword;
    newPassword;
    confirmPassword;
}
exports.ChangePasswordDto = ChangePasswordDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current password for verification',
        example: 'CurrentPassword123!',
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Current password is required' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "currentPassword", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'New password (minimum 8 characters, must contain uppercase, lowercase, number, and special character)',
        example: 'NewPassword123!',
        minLength: 8,
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'New password is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8, { message: 'New password must be at least 8 characters long' }),
    (0, class_validator_1.Matches)(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, { message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)' }),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "newPassword", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Confirm new password (must match new password)',
        example: 'NewPassword123!',
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Confirm password is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Validate)(MatchPasswordsConstraint),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "confirmPassword", void 0);


/***/ }),

/***/ "./apps/auth-service/src/dto/login.dto.ts":
/*!************************************************!*\
  !*** ./apps/auth-service/src/dto/login.dto.ts ***!
  \************************************************/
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
exports.LoginDto = void 0;
const class_validator_1 = __webpack_require__(/*! class-validator */ "class-validator");
class LoginDto {
    email;
    password;
    name;
}
exports.LoginDto = LoginDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LoginDto.prototype, "name", void 0);


/***/ }),

/***/ "./apps/auth-service/src/dto/oauth-signup.dto.ts":
/*!*******************************************************!*\
  !*** ./apps/auth-service/src/dto/oauth-signup.dto.ts ***!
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

/***/ "./apps/auth-service/src/dto/signup.dto.ts":
/*!*************************************************!*\
  !*** ./apps/auth-service/src/dto/signup.dto.ts ***!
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

/***/ "./apps/auth-service/src/entities/auth.token.ts":
/*!******************************************************!*\
  !*** ./apps/auth-service/src/entities/auth.token.ts ***!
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
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AuthToken = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
let AuthToken = class AuthToken {
    id;
    userId;
    token;
    isActive;
    isExpired;
    isRevoked;
    expiresAt;
    revokedAt;
    createdAt;
    updatedAt;
};
exports.AuthToken = AuthToken;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AuthToken.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], AuthToken.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], AuthToken.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], AuthToken.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_expired', default: false }),
    __metadata("design:type", Boolean)
], AuthToken.prototype, "isExpired", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_revoked', default: false }),
    __metadata("design:type", Boolean)
], AuthToken.prototype, "isRevoked", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expires_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", typeof (_a = typeof Date !== "undefined" && Date) === "function" ? _a : Object)
], AuthToken.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'revoked_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
], AuthToken.prototype, "revokedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", typeof (_c = typeof Date !== "undefined" && Date) === "function" ? _c : Object)
], AuthToken.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", typeof (_d = typeof Date !== "undefined" && Date) === "function" ? _d : Object)
], AuthToken.prototype, "updatedAt", void 0);
exports.AuthToken = AuthToken = __decorate([
    (0, typeorm_1.Entity)({ name: 'auth_tokens', schema: 'auth' })
], AuthToken);


/***/ }),

/***/ "./apps/auth-service/src/main.ts":
/*!***************************************!*\
  !*** ./apps/auth-service/src/main.ts ***!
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
const auth_service_module_1 = __webpack_require__(/*! ./auth-service.module */ "./apps/auth-service/src/auth-service.module.ts");
const swagger_1 = __webpack_require__(/*! @nestjs/swagger */ "@nestjs/swagger");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const bodyParser = __importStar(__webpack_require__(/*! body-parser */ "body-parser"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(auth_service_module_1.AuthServiceModule);
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true }));
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-Tenant-ID, x-tenant-id',
        credentials: true,
    });
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('AUTH_SERVICE_PORT') || 8081;
    const SUPER_ADMIN_TENANT_ID = configService.get('SUPER_ADMIN_TENANT_ID') ||
        configService.get('superAdminTenantId') ||
        '9923a60e-1049-412c-a67c-386157b63ed8';
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Event Core - Auth Service API')
        .setDescription(`Handles user login, registration, and authentication. Default Tenant ID: ${SUPER_ADMIN_TENANT_ID}`)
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
        customSiteTitle: 'Event Core - Auth Service API',
    });
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });
    await app.listen(port);
    console.log(`🚀 Auth service running on port ${port}`);
    console.log(`📚 Swagger available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
}
bootstrap();


/***/ }),

/***/ "./apps/auth-service/src/services/auth.service.ts":
/*!********************************************************!*\
  !*** ./apps/auth-service/src/services/auth.service.ts ***!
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AuthService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const axios_1 = __webpack_require__(/*! @nestjs/axios */ "@nestjs/axios");
const rxjs_1 = __webpack_require__(/*! rxjs */ "rxjs");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const auth_token_1 = __webpack_require__(/*! ../entities/auth.token */ "./apps/auth-service/src/entities/auth.token.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const bcrypt = __importStar(__webpack_require__(/*! bcrypt */ "bcrypt"));
let AuthService = class AuthService {
    tenantConnectionFactory;
    configService;
    httpService;
    jwtService;
    constructor(tenantConnectionFactory, configService, httpService, jwtService) {
        this.tenantConnectionFactory = tenantConnectionFactory;
        this.configService = configService;
        this.httpService = httpService;
        this.jwtService = jwtService;
    }
    async validateUser(tenantId, loginDto) {
        const { email, password } = loginDto;
        if (!email || !password) {
            throw new common_1.HttpException('Email and password are required', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`http://localhost:8083/users/email/${encodeURIComponent(email)}`, {
                headers: {
                    'X-Tenant-ID': tenantId,
                },
            }));
            const user = response.data;
            if (!user) {
                throw new common_1.HttpException('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED);
            }
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new common_1.HttpException('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED);
            }
            return user;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'User service error';
                if (status === common_1.HttpStatus.NOT_FOUND) {
                    throw new common_1.HttpException('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED);
                }
                throw new common_1.HttpException(message, status);
            }
            if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
                throw new common_1.HttpException('User service is currently unavailable. Please try again later.', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            }
            if (error.message && error.message.includes('suspended')) {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.FORBIDDEN);
            }
            throw new common_1.HttpException(`Authentication failed: ${error.message || 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async login(user, tenantId) {
        try {
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(auth_token_1.AuthToken);
            const userRolesAndPermissions = await this.getUserRolesAndPermissions(tenantId, user.id);
            const expiresIn = this.configService.get('JWT_EXPIRES_IN') || '1h';
            const now = Math.floor(Date.now() / 1000);
            const expiresInSeconds = this.parseExpiresIn(expiresIn);
            const payload = {
                sub: user.id,
                iss: 'event-core',
                aud: tenantId,
                iat: now,
                userId: user.id,
                tenantId: tenantId,
                email: user.email,
                roles: userRolesAndPermissions.roles.map((r) => r.name),
                permissions: userRolesAndPermissions.permissions.map((p) => p.name),
                scope: userRolesAndPermissions.permissions.map((p) => p.name).join(' '),
            };
            const accessToken = this.jwtService.sign(payload, { expiresIn });
            const expiresAt = new Date();
            expiresAt.setSeconds(expiresAt.getSeconds() + expiresInSeconds);
            const tokenRecord = authTokenRepo.create({
                userId: user.id,
                token: accessToken,
                isActive: true,
                isExpired: false,
                isRevoked: false,
                expiresAt,
            });
            await authTokenRepo.save(tokenRecord);
            const { password, ...safeUser } = user;
            return {
                access_token: accessToken,
                token_type: 'Bearer',
                expires_in: expiresInSeconds,
                scope: userRolesAndPermissions.permissions.join(' '),
                user: {
                    id: safeUser.id,
                    email: safeUser.email,
                    userName: safeUser.userName,
                    fullName: safeUser.fullName,
                    firstName: safeUser.firstName,
                    middleName: safeUser.middleName,
                    lastName: safeUser.lastName,
                    mobileNumber: safeUser.mobileNumber,
                    isActive: safeUser.isActive,
                    isFirstLogin: safeUser.isFirstLogin || false,
                },
                roles: userRolesAndPermissions.roles.map((r) => ({
                    id: r.id,
                    name: r.name,
                    description: r.description,
                })),
                permissions: userRolesAndPermissions.permissions.map((p) => ({
                    id: p.id,
                    name: p.name,
                })),
            };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to generate authentication token: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getUserRolesAndPermissions(tenantId, userId) {
        try {
            const userConn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get('DB_SCHEMA_USER') || 'user';
            const roles = await userConn.query(`
                SELECT DISTINCT r.id, r.name, r.description
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."roles" r ON r.id = ur.role_id
                WHERE ur.user_id = $1
                ORDER BY r.name
            `, [userId]);
            const allPermissions = await userConn.query(`
                -- Permissions from roles
                SELECT DISTINCT p.id, p.name
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."role_permissions" rp ON rp.role_id = ur.role_id
                JOIN "${userSchema}"."permissions" p ON p.id = rp.permission_id
                WHERE ur.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                UNION
                
                -- Direct user permissions
                SELECT DISTINCT p.id, p.name
                FROM "${userSchema}"."user_permissions" up
                JOIN "${userSchema}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                ORDER BY name
            `, [userId]);
            return {
                roles: roles || [],
                permissions: allPermissions || [],
            };
        }
        catch (error) {
            return {
                roles: [],
                permissions: [],
            };
        }
    }
    parseExpiresIn(expiresIn) {
        const match = expiresIn.match(/^(\d+)([smhd])$/);
        if (!match) {
            return 3600;
        }
        const value = parseInt(match[1]);
        const unit = match[2];
        switch (unit) {
            case 's':
                return value;
            case 'm':
                return value * 60;
            case 'h':
                return value * 3600;
            case 'd':
                return value * 86400;
            default:
                return 3600;
        }
    }
    async changePassword(tenantId, userId, currentPassword, newPassword) {
        try {
            const userConn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get('DB_SCHEMA_USER') || 'user';
            const user = await userConn.query(`SELECT id, password, is_first_login FROM "${userSchema}"."users" WHERE id = $1`, [userId]);
            if (!user || user.length === 0) {
                throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
            }
            const userData = user[0];
            if (!userData.is_first_login) {
                const isPasswordValid = await bcrypt.compare(currentPassword, userData.password);
                if (!isPasswordValid) {
                    throw new common_1.HttpException('Current password is incorrect', common_1.HttpStatus.UNAUTHORIZED);
                }
            }
            const isSamePassword = await bcrypt.compare(newPassword, userData.password);
            if (isSamePassword) {
                throw new common_1.HttpException('New password cannot be the same as current password', common_1.HttpStatus.BAD_REQUEST);
            }
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await userConn.query(`UPDATE "${userSchema}"."users" 
                 SET password = $1, 
                     is_first_login = false, 
                     password_changed_at = CURRENT_TIMESTAMP 
                 WHERE id = $2`, [hashedPassword, userId]);
            const sessionsRevoked = await this.revokeAllUserSessions(tenantId, userId);
            return { sessionsRevoked };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to change password: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async revokeAllUserSessions(tenantId, userId) {
        try {
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(auth_token_1.AuthToken);
            const result = await authTokenRepo.update({
                userId: userId,
                isActive: true,
                isRevoked: false,
            }, {
                isActive: false,
                isRevoked: true,
                revokedAt: new Date(),
            });
            return result.affected || 0;
        }
        catch (error) {
            console.error(`Failed to revoke sessions for user ${userId}: ${error.message}`);
            return 0;
        }
    }
    async logout(tenantId, userId, token) {
        try {
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authTokenRepo = dataSource.getRepository(auth_token_1.AuthToken);
            await authTokenRepo.update({
                userId: userId,
                token: token,
            }, {
                isActive: false,
                isRevoked: true,
                revokedAt: new Date(),
            });
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to logout: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async logoutAllDevices(tenantId, userId) {
        const sessionsRevoked = await this.revokeAllUserSessions(tenantId, userId);
        return { sessionsRevoked };
    }
    async signup(tenantId, signupDto) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`http://localhost:8083/users/signup`, signupDto, {
                headers: {
                    'X-Tenant-ID': tenantId,
                },
            }));
            const user = response.data;
            return await this.login(user, tenantId);
        }
        catch (error) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'Signup failed';
                throw new common_1.HttpException(message, status);
            }
            throw new common_1.HttpException(`Signup failed: ${error.message || 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async oauthSignup(tenantId, oauthDto) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`http://localhost:8083/users/oauth-signup`, oauthDto, {
                headers: {
                    'X-Tenant-ID': tenantId,
                },
            }));
            const user = response.data;
            return await this.login(user, tenantId);
        }
        catch (error) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || error.response.data || 'OAuth signup failed';
                throw new common_1.HttpException(message, status);
            }
            throw new common_1.HttpException(`OAuth signup failed: ${error.message || 'Unknown error'}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('TENANT_CONNECTION_FACTORY')),
    __metadata("design:paramtypes", [Function, typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object, typeof (_b = typeof axios_1.HttpService !== "undefined" && axios_1.HttpService) === "function" ? _b : Object, typeof (_c = typeof jwt_1.JwtService !== "undefined" && jwt_1.JwtService) === "function" ? _c : Object])
], AuthService);


/***/ }),

/***/ "./apps/auth-service/src/tenant/tenant-database.provider.ts":
/*!******************************************************************!*\
  !*** ./apps/auth-service/src/tenant/tenant-database.provider.ts ***!
  \******************************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.createTenantConnection = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const auth_token_1 = __webpack_require__(/*! ../entities/auth.token */ "./apps/auth-service/src/entities/auth.token.ts");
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
            const authSchema = configService.get('DB_SCHEMA_AUTH') || 'auth';
            const options = {
                type: 'postgres',
                host: configService.get('DB_HOST', { infer: true }),
                port: parseInt(configService.get('DB_PORT', { infer: true })),
                username: configService.get('DB_USERNAME', { infer: true }),
                password: configService.get('DB_PASSWORD', { infer: true }),
                database: configService.get('DB_NAME', { infer: true }),
                schema: schema === 'auth' ? authSchema : schema,
                entities: [auth_token_1.AuthToken],
                synchronize: true,
            };
            const dataSource = new typeorm_1.DataSource(options);
            await dataSource.initialize();
            if (schema === 'auth' && authSchema && authSchema !== 'public') {
                await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${authSchema}"`);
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
            entities: [auth_token_1.AuthToken],
            synchronize: true,
        };
        try {
            const dataSource = new typeorm_1.DataSource(options);
            await dataSource.initialize();
            if (schema && schema !== 'public') {
                await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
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
        secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
        expiration: process.env.JWT_EXPIRES_IN || '1h',
    }, ports: {
        admin: process.env.ADMIN_PORT || 8082,
        auth: process.env.AUTH_PORT || 8081,
        gateway: process.env.GATEWAY_PORT || 8080,
        user: process.env.USER_PORT || 8083,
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.JwtAuthGuard = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const jwt_1 = __webpack_require__(/*! @nestjs/jwt */ "@nestjs/jwt");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const guard_decorator_1 = __webpack_require__(/*! @app/commons/decorators/guard.decorator */ "./libs/commons/src/decorators/guard.decorator.ts");
let JwtAuthGuard = class JwtAuthGuard {
    jwtService;
    configService;
    reflector;
    tenantConnectionFactory;
    constructor(jwtService, configService, reflector, tenantConnectionFactory) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.reflector = reflector;
        this.tenantConnectionFactory = tenantConnectionFactory;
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
            if (this.tenantConnectionFactory) {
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
            const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            const authSchema = this.configService.get('DB_SCHEMA_AUTH') || 'auth';
            const result = await dataSource.query(`SELECT id, is_active, is_revoked, is_expired, expires_at 
                 FROM "${authSchema}"."auth_tokens" 
                 WHERE token = $1 AND user_id = $2 
                 LIMIT 1`, [token, userId]);
            if (!result || result.length === 0) {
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
    __metadata("design:paramtypes", [typeof (_a = typeof jwt_1.JwtService !== "undefined" && jwt_1.JwtService) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object, typeof (_c = typeof core_1.Reflector !== "undefined" && core_1.Reflector) === "function" ? _c : Object, Function])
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

/***/ "@nestjs/axios":
/*!********************************!*\
  !*** external "@nestjs/axios" ***!
  \********************************/
/***/ ((module) => {

module.exports = require("@nestjs/axios");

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

/***/ "class-validator":
/*!**********************************!*\
  !*** external "class-validator" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("class-validator");

/***/ }),

/***/ "rxjs":
/*!***********************!*\
  !*** external "rxjs" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("rxjs");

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
/******/ 	var __webpack_exports__ = __webpack_require__("./apps/auth-service/src/main.ts");
/******/ 	
/******/ })()
;