// src/modules/categories/categories.module.ts

import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
// 💡 1. ВИПРАВЛЕНО ШЛЯХ: (було '../', стало '../../')
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService, PrismaService],
  exports: [CategoriesService],
})
export class CategoriesModule {} // <-- Ваш app.module.ts тепер знайде цей export