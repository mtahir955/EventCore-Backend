import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global validation for DTOs
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Optionally set a port
  await app.listen(8081);
  console.log(`Auth service running on port 8081`);
}
bootstrap();
