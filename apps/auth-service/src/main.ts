import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {AuthServiceModule} from "./auth-service.module";


async function bootstrap() {
  const app = await NestFactory.create(AuthServiceModule);

  // Enable global validation for DTOs
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Optionally set a port
  await app.listen(8081);
  console.log(`Auth service running on port 8081`);
}
bootstrap();
