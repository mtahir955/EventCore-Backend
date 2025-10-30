import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable global validation for DTOs
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Strip unknown properties
            forbidNonWhitelisted: true, // Throw error for unknown properties
            transform: true, // Auto-transform payloads to DTO instances
        }),
    );

    // Enable CORS if needed
    app.enableCors();

    // Start the server
    const port = process.env.ADMIN_PORT || 8082;
    await app.listen(port);
    console.log(`✅ Admin service running on http://localhost:${port}`);
}
bootstrap();
