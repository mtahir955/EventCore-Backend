import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable global validation for DTOs
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));

    // // Enable CORS
    // app.enableCors({
    //     origin: '*',
    //     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    //     allowedHeaders: 'Content-Type, Authorization, tenant-id',
    // });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('ADMIN_SERVICE_PORT') || 8082;

    // Super Admin Tenant ID - default if not provided
    const SUPER_ADMIN_TENANT_ID = configService.get<string>('SUPER_ADMIN_TENANT_ID') || '9923a60e-1049-412c-a67c-386157b63ed8';

    // --- Swagger Config ---
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - Admin Service APIs')
        .setDescription('Handles tenant management and admin operations. Default Tenant ID: ' + SUPER_ADMIN_TENANT_ID)
        .setVersion('1.0')
        .addBearerAuth()
        .addServer(`http://localhost:${port}`)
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
                // Set default tenant ID if not provided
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

    // JSON version for API Gateway aggregation
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });

    // Start the server
    await app.listen(port);
    console.log(`✅ Admin service running on http://localhost:${port}`);
    console.log(`📚 Swagger UI available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
    console.log(`🔑 Default Tenant ID: ${SUPER_ADMIN_TENANT_ID} (used when X-Tenant-ID header is not provided)`);
}

bootstrap();
