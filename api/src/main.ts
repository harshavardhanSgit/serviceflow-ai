import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Check every request body and query against its DTO before the controller runs.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // fields not in the DTO count as "extra"
      forbidNonWhitelisted: true, // reject extras with 400 instead of removing them
      transform: true, // hand the controller the converted DTO (numbers, defaults), not the raw input
    }),
  );
  // CORS: let our React page (5173) read the API's answers.
  app.enableCors({ origin: 'http://localhost:5173' });
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
