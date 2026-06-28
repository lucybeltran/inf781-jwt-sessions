import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
 const app = await NestFactory.create(AppModule);
 app.use(cookieParser());
 app.enableCors({ origin: process.env.CLIENT_ORIGIN, credentials: true });
 app.useGlobalPipes(
 new ValidationPipe({
 whitelist: true,
 forbidNonWhitelisted: true,
 }),
 );
 await app.listen(3000);
}
bootstrap();
