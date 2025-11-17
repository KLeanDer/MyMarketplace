// src/favorites/favorites.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Додати оголошення в обране
   */
  async addFavorite(userId: string, listingId: string) {
    // 1. Перевіряємо, чи існує оголошення
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    // 2. Перевіряємо, чи воно ВЖЕ не в обраному
    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_listingId: { userId, listingId },
      },
    });

    if (existingFavorite) {
      // Вже в обраному, нічого не робимо
      return existingFavorite;
    }

    // 3. Виконуємо транзакцію: створюємо Favorite + оновлюємо лічильник
    try {
      const [newFavorite] = await this.prisma.$transaction([
        // Створюємо запис про лайк
        this.prisma.favorite.create({
          data: {
            userId,
            listingId,
          },
        }),
        // Оновлюємо лічильник в оголошенні
        this.prisma.listing.update({
          where: { id: listingId },
          data: {
            favorites: { increment: 1 },
          },
        }),
      ]);
      return newFavorite;
    } catch (error) {
      throw new ConflictException('Failed to add favorite');
    }
  }

  /**
   * Видалити оголошення з обраного
   */
  async removeFavorite(userId: string, listingId: string) {
    // 1. Перевіряємо, чи існує запис в обраному
    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_listingId: { userId, listingId },
      },
    });

    if (!existingFavorite) {
      // Якщо його немає, нічого видаляти
      throw new NotFoundException('Favorite entry not found');
    }

    // 2. Виконуємо транзакцію: видаляємо Favorite + оновлюємо лічильник
    try {
      await this.prisma.$transaction([
        // Видаляємо запис про лайк
        this.prisma.favorite.delete({
          where: {
            id: existingFavorite.id,
          },
        }),
        // Зменшуємо лічильник в оголошенні
        this.prisma.listing.update({
          where: { id: listingId },
          data: {
            favorites: { decrement: 1 },
          },
        }),
      ]);
      return { success: true };
    } catch (error) {
      throw new ConflictException('Failed to remove favorite');
    }
  }

  /**
   * Отримати всі обрані оголошення користувача
   */
  async getMyFavorites(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      include: {
        listing: {
          // Включаємо деталі оголошення
          include: {
            images: { select: { url: true } },
            category: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}