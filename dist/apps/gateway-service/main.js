/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
const core_1 = __webpack_require__(1);
const gateway_service_module_1 = __webpack_require__(2);
const common_1 = __webpack_require__(3);
const http_exception_filter_1 = __webpack_require__(18);
const bodyParser = __importStar(__webpack_require__(23));
const config_1 = __webpack_require__(5);
const multer_1 = __importDefault(__webpack_require__(24));
const swagger_1 = __webpack_require__(25);
const bootstrapLogger = new common_1.Logger('Bootstrap');
process.on('unhandledRejection', (reason, promise) => {
    bootstrapLogger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    if (reason instanceof Error) {
        bootstrapLogger.error('Stack trace:', reason.stack);
    }
});
process.on('uncaughtException', (error) => {
    bootstrapLogger.error('Uncaught Exception:', error.message);
    bootstrapLogger.error('Stack trace:', error.stack);
    process.exit(1);
});
process.removeAllListeners('warning');
process.on('warning', () => { });
async function bootstrap() {
    const app = await core_1.NestFactory.create(gateway_service_module_1.GatewayServiceModule, {
        logger: ['error', 'warn'],
    });
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true, transform: true,
    }));
    const logger = new common_1.Logger('Gateway');
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-Tenant-ID, x-tenant-id',
        credentials: true,
    });
    app.use(bodyParser.json({ limit: '500mb' }));
    app.use(bodyParser.urlencoded({ limit: '500mb', extended: true }));
    const upload = (0, multer_1.default)();
    app.use(upload.any());
    app.use((req, res, next) => {
        logger.log(`Gateway received: ${req.method} ${req.url}`);
        next();
    });
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('GATEWAY_SERVICE_PORT') || 8080;
    const SUPER_ADMIN_TENANT_ID = configService.get('SUPER_ADMIN_TENANT_ID') ||
        '9923a60e-1049-412c-a67c-386157b63ed8';
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Event Core - Gateway API')
        .setDescription(`API Gateway for Event Core multi-tenant system. Access all service documentation through /docs`)
        .setVersion('1.0')
        .addBearerAuth()
        .addApiKey({
        type: 'apiKey',
        name: 'X-Tenant-ID',
        in: 'header',
        description: `Tenant ID for multi-tenancy. If not provided, defaults to Super Admin Tenant ID: ${SUPER_ADMIN_TENANT_ID}`,
    }, 'X-Tenant-ID')
        .addServer(`http://localhost:${port}`, 'Gateway Server')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('api', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
        customSiteTitle: 'Event Core - Gateway API',
    });
    await app.listen(port, '0.0.0.0');
    const server = app.getHttpServer();
    const address = server.address();
    const host = typeof address === 'string' ? address : address?.address || '0.0.0.0';
    const actualPort = typeof address === 'string' ? port : address?.port || port;
    console.log('═══════════════════════════════════════════════════════');
    console.log(`🚀 Gateway Service is running`);
    console.log(`   📍 IP Address: ${host}`);
    console.log(`   🔌 Port: ${actualPort}`);
    console.log(`   🌐 URL: http://${host === '0.0.0.0' ? 'localhost' : host}:${actualPort}`);
    console.log(`   📚 Documentation Index: http://localhost:${actualPort}/docs`);
    console.log(`   📚 Unified Docs (All Services): http://localhost:${actualPort}/docs/all`);
    console.log(`   📚 Admin Service Docs: http://localhost:${actualPort}/docs/admin`);
    console.log(`   📚 Auth Service Docs: http://localhost:${actualPort}/docs/auth`);
    console.log(`   📚 User Service Docs: http://localhost:${actualPort}/docs/users`);
    console.log(`   📚 Gateway API Docs: http://localhost:${actualPort}/api`);
    console.log('═══════════════════════════════════════════════════════');
}
bootstrap();


/***/ }),
/* 1 */
/***/ ((module) => {

module.exports = require("@nestjs/core");

/***/ }),
/* 2 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayServiceModule = void 0;
const common_1 = __webpack_require__(3);
const axios_1 = __webpack_require__(4);
const config_1 = __webpack_require__(5);
const gateway_controller_1 = __webpack_require__(6);
const gateway_service_1 = __webpack_require__(7);
const docs_controller_1 = __webpack_require__(10);
const commons_1 = __webpack_require__(12);
let GatewayServiceModule = class GatewayServiceModule {
};
exports.GatewayServiceModule = GatewayServiceModule;
exports.GatewayServiceModule = GatewayServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            axios_1.HttpModule,
            commons_1.CommonsModule,
        ],
        controllers: [docs_controller_1.DocsController, gateway_controller_1.GatewayController],
        providers: [gateway_service_1.GatewayService],
    })
], GatewayServiceModule);


/***/ }),
/* 3 */
/***/ ((module) => {

module.exports = require("@nestjs/common");

/***/ }),
/* 4 */
/***/ ((module) => {

module.exports = require("@nestjs/axios");

/***/ }),
/* 5 */
/***/ ((module) => {

module.exports = require("@nestjs/config");

/***/ }),
/* 6 */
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
exports.GatewayController = void 0;
const common_1 = __webpack_require__(3);
const gateway_service_1 = __webpack_require__(7);
let GatewayController = class GatewayController {
    gatewayService;
    constructor(gatewayService) {
        this.gatewayService = gatewayService;
    }
    async proxy(req, res) {
        if (req.path.startsWith('/docs') || req.path === '/api') {
            return res.status(404).json({ message: 'Route not found' });
        }
        try {
            const result = await this.gatewayService.forwardRequest(req);
            res.status(result.statusCode || 200).send(result.data ?? result);
        }
        catch (err) {
            const status = err.status || err.statusCode || 500;
            const message = err.message || 'Internal server error';
            res.status(status).send({
                statusCode: status,
                message: message,
            });
        }
    }
};
exports.GatewayController = GatewayController;
__decorate([
    (0, common_1.All)('*'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "proxy", null);
exports.GatewayController = GatewayController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [typeof (_a = typeof gateway_service_1.GatewayService !== "undefined" && gateway_service_1.GatewayService) === "function" ? _a : Object])
], GatewayController);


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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var GatewayService_1;
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayService = void 0;
const common_1 = __webpack_require__(3);
const axios_1 = __webpack_require__(4);
const rxjs_1 = __webpack_require__(8);
const form_data_1 = __importDefault(__webpack_require__(9));
let GatewayService = GatewayService_1 = class GatewayService {
    httpService;
    logger = new common_1.Logger(GatewayService_1.name);
    serviceMap = {
        auth: 'http://localhost:8081',
        admin: 'http://localhost:8082',
        users: 'http://localhost:8083',
    };
    constructor(httpService) {
        this.httpService = httpService;
    }
    async forwardRequest(req) {
        if (req.path.startsWith('/docs')) {
            throw new Error('Docs routes should be handled by DocsController');
        }
        let serviceName;
        let targetPath;
        if (req.path.startsWith('/api/v1/')) {
            const pathWithoutPrefix = req.path.replace('/api/v1', '');
            const pathParts = pathWithoutPrefix.split('/').filter(Boolean);
            if (pathParts[0] === 'tenants') {
                serviceName = 'admin';
                targetPath = `/tenants${pathParts.length > 1 ? '/' + pathParts.slice(1).join('/') : ''}`;
            }
            else if (pathParts[0] === 'auth' || pathParts[0] === 'login' || pathParts[0] === 'signup') {
                serviceName = 'auth';
                targetPath = pathParts[0] === 'auth'
                    ? `/${pathParts.join('/')}`
                    : `/auth/${pathParts.join('/')}`;
            }
            else if (pathParts[0] === 'users' || pathParts[0] === 'roles' || pathParts[0] === 'permissions') {
                serviceName = 'users';
                targetPath = `/${pathParts.join('/')}`;
            }
            else {
                throw new Error(`Unknown API endpoint: ${pathParts[0]}`);
            }
        }
        else if (req.path.startsWith('/auth/')) {
            serviceName = 'auth';
            targetPath = req.path;
        }
        else if (req.path.startsWith('/users/')) {
            serviceName = 'users';
            targetPath = req.path;
        }
        else if (req.path.startsWith('/tenants/')) {
            serviceName = 'admin';
            targetPath = req.path;
        }
        else if (req.path.startsWith('/admin/')) {
            serviceName = 'admin';
            targetPath = req.path.replace('/admin', '');
        }
        else {
            const [_, firstSegment, ...pathParts] = req.path.split('/');
            serviceName = firstSegment;
            targetPath = `/${pathParts.join('/')}`;
        }
        const baseUrl = this.serviceMap[serviceName];
        if (!baseUrl) {
            throw new Error(`Unknown service: ${serviceName}`);
        }
        const targetUrl = `${baseUrl}${targetPath}`;
        const method = req.method.toLowerCase();
        const headers = { ...req.headers };
        delete headers['host'];
        delete headers['content-length'];
        let payload;
        if (req.is('multipart/form-data')) {
            const files = req.files;
            const formData = new form_data_1.default();
            for (const [key, value] of Object.entries(req.body)) {
                formData.append(key, value);
            }
            if (files) {
                for (const [key, fileList] of Object.entries(files)) {
                    const fileArray = Array.isArray(fileList) ? fileList : [fileList];
                    for (const file of fileArray) {
                        formData.append(key, file.buffer, file.originalname);
                    }
                }
            }
            payload = formData;
            Object.assign(headers, formData.getHeaders());
        }
        else {
            payload = { ...req.body };
            headers['content-type'] = 'application/json';
        }
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.request({
                url: targetUrl,
                method,
                data: payload,
                headers,
                params: req.query,
                timeout: 30_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
                validateStatus: () => true,
            }));
            return response.data;
        }
        catch (error) {
            this.logger.error(`Error forwarding request to ${serviceName}: ${error.message}`);
            if (error.code === 'ECONNABORTED') {
                throw new Error(`Request to ${serviceName} timed out (30s)`);
            }
            if (error.response) {
                return {
                    statusCode: error.response.status, message: error.response.data,
                };
            }
            throw error;
        }
    }
};
exports.GatewayService = GatewayService;
exports.GatewayService = GatewayService = GatewayService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof axios_1.HttpService !== "undefined" && axios_1.HttpService) === "function" ? _a : Object])
], GatewayService);


/***/ }),
/* 8 */
/***/ ((module) => {

module.exports = require("rxjs");

/***/ }),
/* 9 */
/***/ ((module) => {

module.exports = require("form-data");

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
exports.DocsController = void 0;
const common_1 = __webpack_require__(3);
const axios_1 = __webpack_require__(4);
const rxjs_1 = __webpack_require__(8);
const config_1 = __webpack_require__(5);
const guard_decorator_1 = __webpack_require__(11);
let DocsController = class DocsController {
    httpService;
    configService;
    serviceMap = {
        admin: {
            name: 'Admin Service',
            url: 'http://localhost:8082',
            path: '/admin/docs',
        },
        auth: {
            name: 'Auth Service',
            url: 'http://localhost:8081',
            path: '/auth/docs',
        },
        users: {
            name: 'User Service',
            url: 'http://localhost:8083',
            path: '/users/docs',
        },
    };
    constructor(httpService, configService) {
        this.httpService = httpService;
        this.configService = configService;
    }
    async getDocsIndex(res) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Event Core - API Documentation</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            color: white;
            margin-bottom: 50px;
        }
        .header h1 {
            font-size: 3em;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
            margin-top: 40px;
        }
        .service-card {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: transform 0.3s, box-shadow 0.3s;
            cursor: pointer;
        }
        .service-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        .service-card h2 {
            color: #667eea;
            margin-bottom: 15px;
            font-size: 1.8em;
        }
        .service-card p {
            color: #666;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .service-card a {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: bold;
            transition: background 0.3s;
        }
        .service-card a:hover {
            background: #764ba2;
        }
        .info-box {
            background: rgba(255,255,255,0.2);
            border-radius: 10px;
            padding: 20px;
            margin-top: 30px;
            color: white;
        }
        .info-box h3 {
            margin-bottom: 10px;
        }
        .info-box code {
            background: rgba(0,0,0,0.2);
            padding: 2px 8px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Event Core API Documentation</h1>
            <p>Multi-Tenant Event Management System</p>
        </div>

        <div class="services-grid">
            <div class="service-card" onclick="window.location.href='/docs/admin'">
                <h2>🔧 Admin Service</h2>
                <p>Tenant management, RBAC setup, and super admin operations</p>
                <a href="/docs/admin">View Documentation →</a>
            </div>

            <div class="service-card" onclick="window.location.href='/docs/auth'">
                <h2>🔐 Auth Service</h2>
                <p>User authentication, login, signup (email & OAuth), and password management</p>
                <a href="/docs/auth">View Documentation →</a>
            </div>

            <div class="service-card" onclick="window.location.href='/docs/users'">
                <h2>👥 User Service</h2>
                <p>User management, roles, permissions, and BUYER signup</p>
                <a href="/docs/users">View Documentation →</a>
            </div>
        </div>

        <div class="info-box">
            <h3>📝 Quick Info</h3>
            <p><strong>Default Tenant ID:</strong> <code>9923a60e-1049-412c-a67c-386157b63ed8</code></p>
            <p><strong>Gateway Port:</strong> <code>8080</code></p>
            <p>All services support the <code>X-Tenant-ID</code> header. If not provided, the default Super Admin Tenant ID will be used.</p>
        </div>
    </div>
</body>
</html>
        `;
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    }
    async getAdminDocs(req, res) {
        return this.proxySwaggerUI('admin', req, res);
    }
    async getAuthDocs(req, res) {
        return this.proxySwaggerUI('auth', req, res);
    }
    async getUserDocs(req, res) {
        return this.proxySwaggerUI('users', req, res);
    }
    async getAllDocsJson(res) {
        try {
            const services = ['admin', 'auth', 'users'];
            const docs = {
                openapi: '3.0.0',
                info: {
                    title: 'Event Core - All Services API',
                    description: 'Aggregated API documentation for all Event Core services',
                    version: '1.0.0',
                },
                servers: [
                    { url: 'http://localhost:8080', description: 'Gateway Server' },
                ],
                paths: {},
                components: {
                    schemas: {},
                    securitySchemes: {
                        bearerAuth: {
                            type: 'http',
                            scheme: 'bearer',
                            bearerFormat: 'JWT',
                        },
                        apiKeyAuth: {
                            type: 'apiKey',
                            in: 'header',
                            name: 'X-Tenant-ID',
                        },
                    },
                },
            };
            for (const service of services) {
                try {
                    const serviceInfo = this.serviceMap[service];
                    const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${serviceInfo.url}/docs-json`));
                    if (response.data && response.data.paths) {
                        Object.keys(response.data.paths).forEach(path => {
                            docs.paths[path] = response.data.paths[path];
                        });
                        if (response.data.components?.schemas) {
                            Object.assign(docs.components.schemas, response.data.components.schemas);
                        }
                    }
                }
                catch (error) {
                }
            }
            res.json(docs);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to aggregate documentation' });
        }
    }
    async getAllDocs(res) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Event Core - Unified API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const ui = SwaggerUIBundle({
                url: '/docs/all-json',
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                requestInterceptor: (req) => {
                    // Add default tenant ID if not present
                    if (!req.headers['X-Tenant-ID']) {
                        req.headers['X-Tenant-ID'] = '9923a60e-1049-412c-a67c-386157b63ed8';
                    }
                    return req;
                }
            });
        };
    </script>
</body>
</html>
        `;
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    }
    async proxySwaggerUI(serviceName, req, res) {
        const serviceInfo = this.serviceMap[serviceName];
        if (!serviceInfo) {
            return res.status(404).send('Service not found');
        }
        try {
            const jsonResponse = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${serviceInfo.url}/docs-json`));
            const swaggerJson = jsonResponse.data;
            if (swaggerJson.servers) {
                swaggerJson.servers = swaggerJson.servers.map((server) => ({
                    ...server,
                    url: `http://localhost:8080/${serviceName}`,
                }));
            }
            else {
                swaggerJson.servers = [{ url: `http://localhost:8080/${serviceName}` }];
            }
            const html = `
<!DOCTYPE html>
<html>
<head>
    <title>${serviceInfo.name} - API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
        .swagger-ui .topbar { display: none; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const swaggerJson = ${JSON.stringify(swaggerJson)};
            const ui = SwaggerUIBundle({
                spec: swaggerJson,
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                requestInterceptor: (req) => {
                    // Add default tenant ID if not present
                    if (!req.headers['X-Tenant-ID']) {
                        req.headers['X-Tenant-ID'] = '9923a60e-1049-412c-a67c-386157b63ed8';
                    }
                    // Ensure requests go through gateway
                    if (req.url && !req.url.startsWith('http')) {
                        req.url = 'http://localhost:8080/${serviceName}' + req.url;
                    }
                    return req;
                }
            });
        };
    </script>
    <div style="position: fixed; bottom: 20px; right: 20px; z-index: 9999;">
        <a href="/docs" style="background: #667eea; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">
            ← Back to Docs Index
        </a>
    </div>
</body>
</html>
            `;
            res.setHeader('Content-Type', 'text/html');
            res.send(html);
        }
        catch (error) {
            res.status(503).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Service Unavailable</title>
                    <style>
                        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                        h1 { color: #d32f2f; }
                        a { color: #667eea; text-decoration: none; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>⚠️ Service Unavailable</h1>
                    <p>Unable to connect to <strong>${serviceInfo.name}</strong>.</p>
                    <p>Please ensure the service is running on <code>${serviceInfo.url}</code></p>
                    <p><a href="/docs">← Back to Documentation Index</a></p>
                </body>
                </html>
            `);
        }
    }
};
exports.DocsController = DocsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getDocsIndex", null);
__decorate([
    (0, common_1.Get)('admin'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getAdminDocs", null);
__decorate([
    (0, common_1.Get)('auth'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getAuthDocs", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getUserDocs", null);
__decorate([
    (0, common_1.Get)('all-json'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getAllDocsJson", null);
__decorate([
    (0, common_1.Get)('all'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getAllDocs", null);
exports.DocsController = DocsController = __decorate([
    (0, common_1.Controller)('docs'),
    (0, guard_decorator_1.Public)(),
    __metadata("design:paramtypes", [typeof (_a = typeof axios_1.HttpService !== "undefined" && axios_1.HttpService) === "function" ? _a : Object, typeof (_b = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _b : Object])
], DocsController);


/***/ }),
/* 11 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Public = exports.IS_PUBLIC_KEY = void 0;
const common_1 = __webpack_require__(3);
exports.IS_PUBLIC_KEY = 'isPublic';
const Public = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.Public = Public;


/***/ }),
/* 12 */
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
__exportStar(__webpack_require__(13), exports);
__exportStar(__webpack_require__(14), exports);
__exportStar(__webpack_require__(11), exports);
__exportStar(__webpack_require__(16), exports);
__exportStar(__webpack_require__(17), exports);
__exportStar(__webpack_require__(18), exports);
__exportStar(__webpack_require__(19), exports);
__exportStar(__webpack_require__(22), exports);
__exportStar(__webpack_require__(15), exports);


/***/ }),
/* 13 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsModule = void 0;
const common_1 = __webpack_require__(3);
const commons_service_1 = __webpack_require__(14);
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
/* 14 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CommonsService = void 0;
const common_1 = __webpack_require__(3);
let CommonsService = class CommonsService {
};
exports.CommonsService = CommonsService;
exports.CommonsService = CommonsService = __decorate([
    (0, common_1.Injectable)()
], CommonsService);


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
const common_1 = __webpack_require__(3);
const config_1 = __webpack_require__(5);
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
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RequireAnyPermission = exports.RequirePermission = exports.REQUIRE_PERMISSION_KEY = exports.PERMISSIONS_KEY = void 0;
const common_1 = __webpack_require__(3);
exports.PERMISSIONS_KEY = 'permissions';
exports.REQUIRE_PERMISSION_KEY = 'requirePermission';
const RequirePermission = (permissionName) => (0, common_1.SetMetadata)(exports.REQUIRE_PERMISSION_KEY, permissionName);
exports.RequirePermission = RequirePermission;
const RequireAnyPermission = (...permissionNames) => (0, common_1.SetMetadata)(exports.PERMISSIONS_KEY, permissionNames);
exports.RequireAnyPermission = RequireAnyPermission;


/***/ }),
/* 17 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Tenant = void 0;
const common_1 = __webpack_require__(3);
exports.Tenant = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'];
    if (!tenantId)
        throw new common_1.BadRequestException('Missing X-Tenant-ID header');
    return tenantId;
});


/***/ }),
/* 18 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.HttpExceptionFilter = void 0;
const common_1 = __webpack_require__(3);
let HttpExceptionFilter = class HttpExceptionFilter {
    logger = new common_1.Logger('ExceptionFilter');
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status;
        let message;
        let details;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            }
            else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                const responseObj = exceptionResponse;
                message = responseObj.message || exception.message || 'An error occurred';
                details = responseObj.error || responseObj.details;
            }
            else {
                message = exception.message || 'An error occurred';
            }
        }
        else if (exception instanceof Error) {
            status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Internal server error';
            details = process.env.NODE_ENV === 'development' ? exception.message : undefined;
            this.logger.error(`Unhandled exception: ${exception.message}`, exception.stack, `${request.method} ${request.url}`);
        }
        else {
            status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Internal server error';
        }
        const errorResponse = {
            success: false,
            message,
            ...(details && { details }),
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
        };
        if (status >= 500) {
            this.logger.error(`HTTP ${status} Error: ${message}`, exception instanceof Error ? exception.stack : undefined, `${request.method} ${request.url}`);
        }
        else {
            this.logger.warn(`HTTP ${status} Error: ${message}`, `${request.method} ${request.url}`);
        }
        response.status(status).json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);


/***/ }),
/* 19 */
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
const common_1 = __webpack_require__(3);
const core_1 = __webpack_require__(1);
const jwt_1 = __webpack_require__(20);
const config_1 = __webpack_require__(5);
const guard_decorator_1 = __webpack_require__(11);
const typeorm_1 = __webpack_require__(21);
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
/* 20 */
/***/ ((module) => {

module.exports = require("@nestjs/jwt");

/***/ }),
/* 21 */
/***/ ((module) => {

module.exports = require("typeorm");

/***/ }),
/* 22 */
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
const common_1 = __webpack_require__(3);
const config_1 = __webpack_require__(5);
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
/* 23 */
/***/ ((module) => {

module.exports = require("body-parser");

/***/ }),
/* 24 */
/***/ ((module) => {

module.exports = require("multer");

/***/ }),
/* 25 */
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
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__(0);
/******/ 	
/******/ })()
;