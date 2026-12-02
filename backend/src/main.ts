import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

const PORT = 3001;

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://5.222.32.168',
  'http://trakyaiskele.com',
  'http://www.trakyaiskele.com',
  'http://api.trakyaiskele.com',
  'https://trakyaiskele.com',
  'https://www.trakyaiskele.com',
  'https://api.trakyaiskele.com',
  'https://www.pettowncyprus.com',
  'https://pettowncyprus.com',
  'https://api.pettowncyprus.com',
];

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe());
  app.setGlobalPrefix('api');

  // Statik dosya sunumu (uploads klasörü)
  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads/' });

  await app.listen(PORT, '127.0.0.1');
  console.log(`Backend çalışıyor: http://localhost:${PORT}`);
}
bootstrap();
