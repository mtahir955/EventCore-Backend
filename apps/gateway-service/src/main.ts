import {NestFactory} from '@nestjs/core';
import {GatewayServiceModule} from './gateway-service.module';
import {Logger, ValidationPipe} from '@nestjs/common';
import {APP_FILTER} from '@nestjs/core';
import {HttpExceptionFilter} from '@app/commons/filters/http-exception.filter';
import * as bodyParser from 'body-parser';
import {ConfigService} from '@nestjs/config';
import multer from 'multer';
import {DocumentBuilder, SwaggerModule} from '@nestjs/swagger';

const bootstrapLogger = new Logger('Bootstrap');

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    bootstrapLogger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    if (reason instanceof Error) {
        bootstrapLogger.error('Stack trace:', reason.stack);
    }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
    bootstrapLogger.error('Uncaught Exception:', error.message);
    bootstrapLogger.error('Stack trace:', error.stack);
    process.exit(1);
});

// Suppress Node.js deprecation warnings
process.removeAllListeners('warning');
process.on('warning', () => {}); // Suppress all warnings

async function bootstrap() {
    // Suppress verbose NestJS logging during startup
    const app = await NestFactory.create(GatewayServiceModule, {
        logger: ['error', 'warn'], // Only show errors and warnings
    });

    // Global exception filter for consistent error responses
    app.useGlobalFilters(new HttpExceptionFilter());

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true, transform: true,
    }),);

    const logger = new Logger('Gateway');

    // Enable CORS
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-Tenant-ID, x-tenant-id',
        credentials: true,
    });

    // Body parsing
    app.use(bodyParser.json({limit: '500mb'}));
    app.use(bodyParser.urlencoded({limit: '500mb', extended: true}));

    // Multer for multipart/form-data
    const upload = multer();
    app.use(upload.any());

    // Logging middleware
    app.use((req, res, next) => {
        logger.log(`Gateway received: ${req.method} ${req.url}`);
        next();
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('GATEWAY_SERVICE_PORT') || 8080;

    // Super Admin Tenant ID
    const SUPER_ADMIN_TENANT_ID = configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                                  '9923a60e-1049-412c-a67c-386157b63ed8';

    // Setup Swagger for Gateway (aggregated docs)
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - Gateway API')
        .setDescription(`API Gateway for Event Core multi-tenant system. Access all service documentation through /docs`)
        .setVersion('1.0')
        .addBearerAuth()
        .addApiKey(
            {
                type: 'apiKey',
                name: 'X-Tenant-ID',
                in: 'header',
                description: `Tenant ID for multi-tenancy. If not provided, defaults to Super Admin Tenant ID: ${SUPER_ADMIN_TENANT_ID}`,
            },
            'X-Tenant-ID',
        )
        .addServer(`http://localhost:${port}`, 'Gateway Server')
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api', app, document, {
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
