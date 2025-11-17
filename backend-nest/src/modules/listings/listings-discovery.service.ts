// listings-discovery.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ListingsDiscoveryService {
  constructor(private prisma: PrismaService) {}

  /**
   * === Популярні ===
   */
  async getPopularListings() {
    return this.prisma.listing.findMany({
      where: { status: 'active' },
      orderBy: [
        { views: 'desc' },
        { favorites: 'desc' },
        { ordersCount: 'desc' },
      ],
      take: 24,
      include: { images: { select: { url: true } }, category: true },
    });
  }

  /**
   * === Рекомендації (для головної сторінки) ===
   */
  async getRecommendations(recentIds?: string) {
    const ids = recentIds ? recentIds.split(',').filter(Boolean) : [];
    let categoryIds: string[] = [];

    if (ids.length > 0) {
      const recent = await this.prisma.listing.findMany({
        where: { id: { in: ids }, status: 'active' },
        select: { categoryId: true },
      });
      categoryIds = [
        ...new Set(recent.map((r) => r.categoryId).filter(Boolean) as string[]),
      ];
    }

    if (categoryIds.length === 0) {
      const popular = await this.getPopularListings(); 
      return {
        basedOnViews: [],
        // 💡 Ми не можемо гарантувати стабільний рандом тут, 
        // але це для головної сторінки, тому залишаємо перемішування.
        popular: popular.sort(() => Math.random() - 0.5), 
        trendingWeek: await this.getTrendingWeek(),
      };
    }

    const basedOnViews = await this.prisma.listing.findMany({
      where: { categoryId: { in: categoryIds }, status: 'active' },
      orderBy: [{ views: 'desc' }],
      take: 24,
      include: { images: { select: { url: true } }, category: true },
    });

    return {
      basedOnViews,
      popular: await this.getPopularListings(),
      trendingWeek: await this.getTrendingWeek(),
    };
  }

  /**
   * === Схожі оголошення ===
   */
  async getRelated(id: string) {
    const base = await this.prisma.listing.findUnique({
      where: { id },
      select: { categoryId: true },
    });
    if (!base || !base.categoryId) return [];

    return this.prisma.listing.findMany({
      where: {
        categoryId: base.categoryId,
        status: 'active',
        id: { not: id },
      },
      orderBy: [{ createdAt: 'desc' }],
      take: 12,
      include: { images: { select: { url: true } }, category: true },
    });
  }

  /**
   * === Тренди тижня ===
   */
  async getTrendingWeek() {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return this.prisma.listing.findMany({
      where: { status: 'active', createdAt: { gte: weekAgo } },
      orderBy: [{ views: 'desc' }],
      take: 24,
      include: { images: { select: { url: true } }, category: true },
    });
  }

  /**
   * === Сторінка "Цікаве" (Explore) з пагінацією ===
   * Виправлено: прибрано перемішування, щоб уникнути дублікатів при прокручуванні.
   */
  async getExploreListings(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const total = await this.prisma.listing.count({
      where: { status: 'active' },
    });

    const listings = await this.prisma.listing.findMany({
      where: { status: 'active' },
      include: {
        images: true,
        category: true,
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' }, // 💡 1. Стабільне сортування
      skip,
      take: limit,
    });

    // 💡 2. ВИДАЛЕНО: const shuffled = listings.sort(() => Math.random() - 0.5);
    
    return {
      total,
      page,
      limit,
      listings: listings, // 💡 3. Використовуємо listings без перемішування
      hasMore: skip + listings.length < total,
    };
  }
}