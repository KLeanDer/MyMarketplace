import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Разрешаем запросы с фронта (Vite и React)
  app.enableCors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'],
    credentials: true,
  });

  // ✅ Глобальный префикс для всех маршрутов
  app.setGlobalPrefix('api');

  // ✅ Глобальная валидация DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // ✅ Запуск на всех интерфейсах (важно!)
  const port = process.env.PORT || 4000;
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Server is running on http://localhost:${port}/api`);
}

bootstrap();
