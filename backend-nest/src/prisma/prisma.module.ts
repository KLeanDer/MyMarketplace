// src/prisma/prisma.module.ts
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // 👈 Робить цей модуль доступним скрізь
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}