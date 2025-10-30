import {ValidationPipe} from '@nestjs/common';
import {NestFactory} from '@nestjs/core';
import {UserServiceModule} from './user-service.module';
import {ConfigService} from '@nestjs/config';

async function bootstrap() {
    const app = await NestFactory.create(UserServiceModule);

    // Enable global validation for DTOs
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.enableCors();

    const configService = app.get(ConfigService);
    const port = configService.get<number>('USER_PORT') || 8083;
    await app.listen(port);
    console.log(`✅ User service started on http://localhost:${port}`);
}
bootstrap();
