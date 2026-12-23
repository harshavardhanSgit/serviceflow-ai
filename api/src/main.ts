import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './common/configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const corsOrigin = process.env.CORS_ORIGIN;
  if (!corsOrigin) {
    throw new Error(
      'CORS_ORIGIN is missing. Add it to api/.env (see api/.env.example)',
    );
  }
  configureApp(app); // validation rules, shared with the test app
  app.enableCors({ origin: corsOrigin });
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
