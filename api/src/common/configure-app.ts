import { INestApplication, ValidationPipe } from '@nestjs/common';

// Settings every copy of the app needs: the real server (main.ts) and the test app.
export function configureApp(app: INestApplication): void {
  // Check every request body and query against its DTO before the controller runs.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // fields not in the DTO count as "extra"
      forbidNonWhitelisted: true, // reject extras with 400 instead of removing them
      transform: true, // hand the controller the converted DTO (numbers, defaults), not the raw input
    }),
  );
}
