// src/modules/listings/listings.module.ts

import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SearchModule } from '../search/search.module';

// --- Контролери ---
import { ListingsController } from './listings.controller';
import { ListingsModerationController } from './listings-moderation.controller'; // 👈 Новий

// --- Сервіси ---
import { ListingsService } from './listings.service';
import { ListingsAnalyticsService } from './listings-analytics.service';
import { ListingsDiscoveryService } from './listings-discovery.service';
import { ListingsModerationService } from './listings-moderation.service'; // 👈 Новий

@Module({
  imports: [
    SearchModule, // Надає 'SearchService'
  ],
  controllers: [
    ListingsController, // Публічний контролер
    ListingsModerationController, // 👈 Контролер для адмінки
  ],
  providers: [
    PrismaService,

    // Всі наші сервіси, пов'язані з оголошеннями
    ListingsService,
    ListingsAnalyticsService,
    ListingsDiscoveryService,
    ListingsModerationService, // 👈 Новий сервіс
  ],
  exports: [
    // Експортуємо всі, щоб їх можна було використовувати в інших модулях
    ListingsService,
    ListingsAnalyticsService,
    ListingsDiscoveryService,
    ListingsModerationService,
  ],
})
export class ListingsModule {}