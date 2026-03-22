import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('APIGateway');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend communication
  app.enableCors();

  // Set a global prefix for your routes (e.g. /api/users)
  app.setGlobalPrefix('api');

  // Enable graceful shutdown (SIGINT/SIGTERM) for Kubernetes/Docker container lifecycle
  app.enableShutdownHooks();

  // Enable robust global validation using DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strips away unspecified properties in your DTOs
      forbidNonWhitelisted: true, // Throws error if payload has Extra fields
      transform: true, // Auto-transforms payloads to your DTO classes
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`🚀 API Gateway is running on: http://localhost:${port}/api`);
}
bootstrap();
