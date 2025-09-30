import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';



async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable DTO validation globally
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Admin service runs on port 3000
  await app.listen(8082);
  console.log('Admin service running on http://localhost:8082');
}
bootstrap();
