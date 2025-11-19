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

    const DEFAULT_TENANT_ID = configService.get<number>('DEFAULT_TENANT_ID');

    // --- Swagger Config ---
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - Admin Service APIs')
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

    // Start the server
    await app.listen(port);
    console.log(`✅ Admin service running on http://localhost:${port}`);
    // console.log(`📚 Swagger available at http://localhost:${port}/docs`);
    // console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
}

bootstrap();
