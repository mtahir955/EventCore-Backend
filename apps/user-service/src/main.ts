import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user-service.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create(UserServiceModule);

    // Enable validation globally
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    // app.enableCors();

    const configService = app.get(ConfigService);
    const port = configService.get<number>('USER_SERVICE_PORT') || 8083;

    const DEFAULT_TENANT_ID = configService.get<number>('DEFAULT_TENANT_ID');

    // --- Swagger Config ---
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - User Service API')
        .setDescription('Handles user management and tenant-level operations')
        .setVersion('1.0')
        .addBearerAuth()
        .addServer(`http://localhost:${port}`)
        .addApiKey(
            {
                type: 'apiKey',
                name: 'X-Tenant-ID',
                in: 'header',
                description: 'Tenant ID for multi-tenancy',
            },
            'X-Tenant-ID',
        )
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    // Setup Swagger UI with default tenant ID
    SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            requestInterceptor: (req) => {
                // Automatically add default tenant ID if not provided
                if (!req.headers['x-tenant-id']) {
                    req.headers['x-tenant-id'] = DEFAULT_TENANT_ID;
                }
                return req;
            },
        },
    });

    // JSON version for API Gateway aggregation
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });

    await app.listen(port);
    console.log(`✅ User service running on http://localhost:${port}`);
    console.log(`📚 Swagger UI available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
}

bootstrap();
