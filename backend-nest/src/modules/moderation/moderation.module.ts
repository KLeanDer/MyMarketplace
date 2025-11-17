// src/moderation/moderation.module.ts
import { Module } from '@nestjs/common';
import { ModerationService } from './moderation.service';
import { ModerationController } from './moderation.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { SearchModule } from '../search/search.module';

@Module({
  imports: [SearchModule], // Нам потрібен SearchService
  controllers: [ModerationController],
  providers: [ModerationService, PrismaService],
})
export class ModerationModule {}