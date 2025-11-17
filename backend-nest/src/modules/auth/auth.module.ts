// src/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtOptionalGuard } from './jwt-optional.guard';
import { ModeratorGuard } from './moderator.guard';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';

// 👇 1. Імпортуйте PrismaService
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET, // Переконайтеся, що тут ваш ключ
      signOptions: { expiresIn: '1d' }, // Налаштуйте час життя токена
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    JwtOptionalGuard,
    ModeratorGuard,
    PrismaService, // 👈 2. Додайте PrismaService сюди
  ],
  exports: [
    AuthService,
    JwtAuthGuard,
    JwtOptionalGuard,
    ModeratorGuard,
  ],
})
export class AuthModule {}