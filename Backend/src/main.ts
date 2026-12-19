import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './core/filters/all-exceptions.filter';
import { TransformInterceptor } from './core/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Strict Security Headers (izinkan cross-origin untuk frontend domain terpisah)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // 2. Cookie Parser
  app.use(cookieParser(process.env.COOKIE_SECRET));

  // 3. Strict CORS (otomatis trim spasi & hapus trailing slash)
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : ['http://localhost:3000', 'http://localhost:8081'];

  app.enableCors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin) ||
        (process.env.NODE_ENV !== 'production' &&
          (normalizedOrigin.startsWith('exp://') ||
            normalizedOrigin.startsWith('http://192.168.') ||
            normalizedOrigin.startsWith('http://localhost:')))
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Blocked by CORS Policy: Untrusted Origin (${origin})`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Idempotency-Key',
      'X-Image-Hash',
      'X-Device-Id',
      'X-Client-Platform',
    ],
    optionsSuccessStatus: 204,
  });

  // 4. Global API Prefix
  app.setGlobalPrefix('api/v1');

  // 5. Global Validation Pipe (Strict White-listing against Mass Assignment)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 6. Global Exception Filter & Transform Interceptor
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`[JEJARING-SEWU ENGINE] Running on port ${port} with API prefix /api/v1`);
}
bootstrap();
