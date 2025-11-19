import {NestFactory} from '@nestjs/core';
import {GatewayServiceModule} from './gateway-service.module';
import {Logger, ValidationPipe} from '@nestjs/common';
import * as bodyParser from 'body-parser';
import {ConfigService} from '@nestjs/config';
import multer from 'multer';

async function bootstrap() {
    const app = await NestFactory.create(GatewayServiceModule, {cors: true});

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true, transform: true,
    }),);

    const logger = new Logger('Gateway');

    // // Enable CORS
    // app.enableCors({
    //     origin: '*',
    //     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    //     allowedHeaders: 'Content-Type, Authorization, tenant-id',
    // });

    // Body parsing
    app.use(bodyParser.json({limit: '50mb'}));
    app.use(bodyParser.urlencoded({limit: '50mb', extended: true}));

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

    await app.listen(port);
    logger.log(`🚀 Gateway Service running on port ${port}`);
}

bootstrap();
