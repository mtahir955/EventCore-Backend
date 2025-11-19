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
const bodyParser = __importStar(__webpack_require__(10));
const config_1 = __webpack_require__(5);
const multer_1 = __importDefault(__webpack_require__(11));
async function bootstrap() {
    const app = await core_1.NestFactory.create(gateway_service_module_1.GatewayServiceModule, { cors: true });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true, transform: true,
    }));
    const logger = new common_1.Logger('Gateway');
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    const upload = (0, multer_1.default)();
    app.use(upload.any());
    app.use((req, res, next) => {
        logger.log(`Gateway received: ${req.method} ${req.url}`);
        next();
    });
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('GATEWAY_SERVICE_PORT') || 8080;
    await app.listen(port);
    logger.log(`🚀 Gateway Service running on port ${port}`);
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
let GatewayServiceModule = class GatewayServiceModule {
};
exports.GatewayServiceModule = GatewayServiceModule;
exports.GatewayServiceModule = GatewayServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule.forRoot({
                isGlobal: true,
            }), axios_1.HttpModule,], controllers: [gateway_controller_1.GatewayController], providers: [gateway_service_1.GatewayService],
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
        auth: 'http://localhost:8081', admin: 'http://localhost:8082', users: 'http://localhost:8083',
    };
    constructor(httpService) {
        this.httpService = httpService;
    }
    async forwardRequest(req) {
        const [_, serviceName, ...pathParts] = req.path.split('/');
        const baseUrl = this.serviceMap[serviceName];
        if (!baseUrl) {
            throw new Error(`Unknown service: ${serviceName}`);
        }
        const targetUrl = `${baseUrl}/${serviceName}/${pathParts.join('/')}`;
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
/***/ ((module) => {

module.exports = require("body-parser");

/***/ }),
/* 11 */
/***/ ((module) => {

module.exports = require("multer");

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