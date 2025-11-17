// src/modules/listings/listings-moderation.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SearchService } from '../search/search.service';

@Injectable()
export class ListingsModerationService {
  constructor(
    private prisma: PrismaService,
    private searchService: SearchService,
  ) {}

  /**
   * === 1. Отримати чергу на модерацію ===
   * Повертає список оголошень для адмін-панелі, включаючи
   * ВСІ пов'язані дані (користувач, зображення, категорія).
   * Це вирішує вашу проблему "не підвантажуються дані модератору".
   */
  async getModerationQueue() {
    return this.prisma.listing.findMany({
      where: {
        status: 'pending', // Тільки ті, що чекають
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        images: true, // Включаємо зображення з їх riskLevel, phash і т.д.
        category: { select: { id: true, name: true } },
      },
      orderBy: {
        createdAt: 'asc', // Найстаріші в черзі - перші
      },
    });
  }

  /**
   * === 2. Створити запис у черзі модерації ===
   * Викликається з listings.service.ts при створенні оголошення.
   */
  async createQueueEntry(listingId: string, userId: string) {
    // Тут ми також можемо отримати дані від вашого "фільтра порнографії",
    // якщо він передає їх у DTO.
    return this.prisma.moderationQueue.create({
      data: {
        listingId: listingId,
        userId: userId,
        status: 'pending',
        // riskLevel: dto.riskLevel ?? 'pending',
        // notes: dto.autoModerationNotes ?? null,
      },
    });
  }

  /**
   * === 3. Схвалити оголошення ===
   */
  async approveListing(listingId: string /*, moderatorId: string */) {
    // 1. Перевіряємо, чи існує оголошення і чи воно 'pending'
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'pending') {
      throw new NotFoundException('Listing not found or not pending moderation');
    }

    // 2. Виконуємо транзакцію:
    const [updatedListing] = await this.prisma.$transaction([
      // A. Оновлюємо статус оголошення на 'active'
      this.prisma.listing.update({
        where: { id: listingId },
        data: { status: 'active' },
      }),
      // B. Оновлюємо запис у черзі модерації
      this.prisma.moderationQueue.updateMany({
        where: { listingId: listingId, status: 'pending' },
        data: {
          status: 'approved',
          reviewedAt: new Date(),
          // reviewedBy: moderatorId, // (коли додасте ModeratorGuard)
        },
      }),
    ]);

    // 3. ТІЛЬКИ ТЕПЕР додаємо оголошення в пошук MeiliSearch
    await this.searchService.addToIndex(updatedListing).catch((e) => {
      console.error('Meilisearch index error on approve:', e.message);
    });

    return updatedListing;
  }

  /**
   * === 4. Відхилити оголошення ===
   */
  async denyListing(
    listingId: string,
    reason: string /*, moderatorId: string */,
  ) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'pending') {
      throw new NotFoundException('Listing not found or not pending moderation');
    }

    // 1. Виконуємо транзакцію:
    const [updatedListing] = await this.prisma.$transaction([
      // A. Оновлюємо статус оголошення на 'denied'
      this.prisma.listing.update({
        where: { id: listingId },
        data: { status: 'denied' },
      }),
      // B. Оновлюємо запис у черзі
      this.prisma.moderationQueue.updateMany({
        where: { listingId: listingId, status: 'pending' },
        data: {
          status: 'denied',
          notes: reason,
          reviewedAt: new Date(),
          // reviewedBy: moderatorId,
        },
      }),
    ]);

    // 2. Переконуємося, що воно видалено з MeiliSearch
    await this.searchService.removeFromIndex(listingId).catch((e) => {
      console.error('Meilisearch delete error on deny:', e.message);
    });

    return updatedListing;
  }
}