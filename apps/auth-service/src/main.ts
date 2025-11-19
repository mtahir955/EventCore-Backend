import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AuthServiceModule } from './auth-service.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as bodyParser from 'body-parser';

async function bootstrap() {
    const app = await NestFactory.create(AuthServiceModule);

    // Global validation
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    // app.enableCors({
    //     origin: '*',
    //     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    //     allowedHeaders: 'Content-Type, Authorization, tenant-id',
    // });

    app.use(bodyParser.json({ limit: '5mb' }));
    app.use(bodyParser.urlencoded({ extended: true }));

    const configService = app.get(ConfigService);
    const port = configService.get<number>('AUTH_SERVICE_PORT') || 8081;

    const DEFAULT_TENANT_ID = configService.get<number>('DEFAULT_TENANT_ID');

    const swaggerConfig = new DocumentBuilder()
        .setTitle('Event Core - Auth Service API')
        .setDescription('Handles user login, registration, and authentication')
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

    SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            requestInterceptor: (req) => {
                // Always set default tenant ID if not provided
                if (!req.headers['x-tenant-id']) {
                    req.headers['x-tenant-id'] = DEFAULT_TENANT_ID;
                }
                return req;
            },
        },
    });

    // JSON for API Gateway
    app.getHttpAdapter().get('/docs-json', (req, res) => {
        res.json(document);
    });

    await app.listen(port);
    console.log(`🚀 Auth service running on port ${port}`);
    console.log(`📚 Swagger available at http://localhost:${port}/docs`);
    console.log(`📄 Swagger JSON available at http://localhost:${port}/docs-json`);
}

bootstrap();
