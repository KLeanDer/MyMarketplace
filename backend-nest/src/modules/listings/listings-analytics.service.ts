// listings-analytics.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ListingsAnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * === Лічильник переглядів ===
   * Збільшує лічильник переглядів для оголошення.
   * Якщо передано userId, фіксує перегляд, щоб не зараховувати повторно.
   */
  async incrementViews(listingId: string, userId?: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });
    if (!listing) throw new NotFoundException('Listing not found');

    const alreadyViewed = userId
      ? await this.prisma.listingView.findFirst({
          where: { listingId, userId },
        })
      : null;

    // Збільшуємо лічильник тільки якщо унікальний перегляд
    if (!alreadyViewed) {
      await this.prisma.listing.update({
        where: { id: listingId },
        data: { views: { increment: 1 } },
      });

      // Якщо користувач авторизований, записуємо його перегляд
      if (userId) {
        await this.prisma.listingView.create({
          data: { listingId, userId },
        });
      }
    }

    return { success: true };
  }
}