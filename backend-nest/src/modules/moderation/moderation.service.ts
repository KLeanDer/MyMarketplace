// src/moderation/moderation.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SearchService } from '../search/search.service';

@Injectable()
export class ModerationService {
  constructor(
    private prisma: PrismaService,
    private searchService: SearchService,
  ) {}

  /**
   * === 1. Отримати чергу на модерацію ===
   * Повертає всі оголошення зі статусом 'pending'.
   * Це вирішує вашу проблему "не підвантажуються дані",
   * оскільки ми примусово вмикаємо ВСІ пов'язані дані.
   */
  async getModerationQueue() {
    return this.prisma.listing.findMany({
      where: {
        status: 'pending',
      },
      include: {
        // 👇 Включаємо всі дані, потрібні модератору
        user: true, // Вся інформація про користувача (окрім пароля)
        images: true, // Всі зображення, вкл. riskLevel, phash і т.д.
        category: true, // Інформація про категорію
      },
      orderBy: {
        createdAt: 'asc', // Найстаріші спочатку
      },
    });
  }

  /**
   * === 2. Схвалити оголошення ===
   */
  async approveListing(listingId: string /*, moderatorId: string */) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'pending') {
      throw new NotFoundException('Listing not found or not pending');
    }

    // 1. Оновлюємо статус оголошення на 'active'
    const updatedListing = await this.prisma.listing.update({
      where: { id: listingId },
      data: {
        status: 'active',
      },
    });

    // 2. Оновлюємо пов'язаний запис у ModerationQueue (якщо він є)
    await this.prisma.moderationQueue.updateMany({
      where: { listingId: listingId, status: 'pending' },
      data: {
        status: 'approved',
        // reviewedBy: moderatorId, // (коли у вас буде 'ModeratorGuard')
        reviewedAt: new Date(),
      },
    });

    // 3. ТІЛЬКИ ТЕПЕР додаємо оголошення в MeiliSearch
    await this.searchService.addToIndex(updatedListing).catch((e) => {
      console.error('Meilisearch index error on approve:', e.message);
    });

    return updatedListing;
  }

  /**
   * === 3. Відхилити оголошення ===
   */
  async denyListing(
    listingId: string,
    reason: string /*, moderatorId: string */
  ) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'pending') {
      throw new NotFoundException('Listing not found or not pending');
    }

    // 1. Оновлюємо статус на 'denied' (або 'blocked', на ваш вибір)
    const updatedListing = await this.prisma.listing.update({
      where: { id: listingId },
      data: {
        status: 'denied',
      },
    });

    // 2. Оновлюємо ModerationQueue
    await this.prisma.moderationQueue.updateMany({
      where: { listingId: listingId, status: 'pending' },
      data: {
        status: 'denied',
        notes: reason,
        // reviewedBy: moderatorId,
        reviewedAt: new Date(),
      },
    });

    // 3. (Опціонально) Переконуємося, що воно видалено з MeiliSearch, про всяк випадок
    await this.searchService.removeFromIndex(listingId).catch((e) => {
      console.error('Meilisearch delete error on deny:', e.message);
    });

    return updatedListing;
  }
}