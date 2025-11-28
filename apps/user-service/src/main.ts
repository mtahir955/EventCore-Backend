import { ValidationPipe, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user-service.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from '@app/commons/filters/http-exception.filter';
import * as bodyParser from 'body-parser';

const logger = new Logger('Bootstrap');

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    if (reason instanceof Error) {
        logger.error('Stack trace:', reason.stack);
    }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error.message);
    logger.error('Stack trace:', error.stack);
    process.exit(1);
});

// Suppress Node.js deprecation warnings
process.removeAllListeners('warning');
process.on('warning', () => {}); // Suppress all warnings

async function bootstrap() {
    // Suppress verbose NestJS logging during startup
    const app = await NestFactory.create(UserServiceModule, {
        logger: ['error', 'warn'], // Only show errors and warnings
    });

    // Global exception filter for consistent error responses
    app.useGlobalFilters(new HttpExceptionFilter());

    // Enable validation globally
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    // Enable CORS
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-Tenant-ID, x-tenant-id',
        credentials: true,
    });

    // Body parsing with increased limit for large payloads
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

    const configService = app.get(ConfigService);
    const port = configService.get<number>('USER_SERVICE_PORT') || 8083;

    // Super Admin Tenant ID - default if not provided
    const SUPER_ADMIN_TENANT_ID = configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                                   configService.get<string>('superAdminTenantId') ||
                                   '9923a60e-1049-412c-a67c-386157b63ed8';

    // --- Swagger Config ---
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - User Service API')
        .setDescription(`Handles user, role, and permission management. Default Tenant ID: ${SUPER_ADMIN_TENANT_ID}`)
        .setVersion('1.0')
        .addBearerAuth()
        .addServer('http://localhost:8080', 'Gateway Server')
        .addServer(`http://localhost:${port}`, 'Direct Service')
        .addApiKey(
            {
                type: 'apiKey',
                name: 'X-Tenant-ID',
                in: 'header',
                description: `Tenant ID for multi-tenancy. If not provided, defaults to Super Admin Tenant ID: ${SUPER_ADMIN_TENANT_ID}`,
            },
            'X-Tenant-ID',
        )
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    // Setup Swagger UI with default tenant ID
    SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            defaultModelsExpandDepth: -1,
            requestInterceptor: (req) => {
                // Automatically add default tenant ID if not provided
                if (!req.headers['x-tenant-id']) {
                    req.headers['x-tenant-id'] = SUPER_ADMIN_TENANT_ID;
                }
                return req;
            },
        },
        customSiteTitle: 'Event Core - User Service API',
    });

    // JSON version for API Gateway aggregation
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });

    const bootstrapLogger = new Logger('Bootstrap');
    await app.listen(port, '0.0.0.0');
    const server = app.getHttpServer();
    const address = server.address();
    const host = typeof address === 'string' ? address : address?.address || '0.0.0.0';
    const actualPort = typeof address === 'string' ? port : address?.port || port;
    
    console.log('═══════════════════════════════════════════════════════');
    console.log(`✅ User Service is running`);
    console.log(`   📍 IP Address: ${host}`);
    console.log(`   🔌 Port: ${actualPort}`);
    console.log(`   🌐 URL: http://${host === '0.0.0.0' ? 'localhost' : host}:${actualPort}`);
    console.log(`   📚 Swagger UI: http://localhost:${actualPort}/docs`);
    console.log(`   📄 Swagger JSON: http://localhost:${actualPort}/docs-json`);
    console.log('═══════════════════════════════════════════════════════');
}

bootstrap();
