// src/modules/listings/listings.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { SearchService } from '../search/search.service';
import { ListingsModerationService } from './listings-moderation.service';
import slugify from 'slugify';
import { nanoid } from 'nanoid';
import { Prisma } from '@prisma/client'; // ⭐️ Імпортуємо типи Prisma (для виправлення TS2322)

// 💡 1. Функція для створення SEO Title (без змін)
function generateSeoTitle(dto: CreateListingDto, categoryName: string, brandName: string | null): string {
    const titleParts = [
        dto.title,
        dto.condition === 'new' ? 'Новий' : 'Б/В',
        brandName, 
        categoryName, 
        dto.price ? `Ціна: ${dto.price}` : null,
        dto.city,
    ].filter(Boolean);
    
    const generatedTitle = `${titleParts.slice(0, 5).join(' | ')} | STP Marketplace`;
    return generatedTitle.substring(0, 60); 
}

@Injectable()
export class ListingsService {
  constructor(
    private prisma: PrismaService,
    public searchService: SearchService, 
    private moderationService: ListingsModerationService,
  ) {}

  // === 🔍 Пошук через Meilisearch (ВАШ КОД 1:1) ===
  async search(
    q: string, 
    page: number = 1, 
    filters?: string, 
    sortParam?: string[]
  ) {
    return this.searchService.search(q, page, filters, sortParam);
  }

  // === 🎯 Фільтрований пошук (Prisma) (ВАШ КОД 1:1) ===
  async getFilteredListings(query: {
    q?: string; categoryIds?: string; city?: string; minPrice?: string; maxPrice?: string;
    condition?: string; delivery?: string; isOriginal?: string; sort?: string;
  }) {
    const where: any = { status: 'active' };

    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    if (query.categoryIds) {
      const ids = query.categoryIds.split(',').filter(Boolean);
      if (ids.length > 0) where.categoryId = { in: ids };
    }
    if (query.city) where.city = { contains: query.city, mode: 'insensitive' };
    if (query.condition) where.condition = query.condition;
    if (query.delivery === 'true') where.deliveryAvailable = true;
    if (query.isOriginal === 'true') where.isOriginal = true;
    if (query.minPrice || query.maxPrice) {
      where.price = {};
      if (query.minPrice) where.price.gte = Number(query.minPrice);
      if (query.maxPrice) where.price.lte = Number(query.maxPrice);
    }
    let orderBy: any = { createdAt: 'desc' };
    if (query.sort === 'price_asc') orderBy = { price: 'asc' };
    if (query.sort === 'price_desc') orderBy = { price: 'desc' };

    return this.prisma.listing.findMany({
      where,
      orderBy,
      include: {
        images: { select: { url: true } },
        category: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
  }

  // === Всі оголошення (для профілю / адмінки) (ВАШ КОД 1:1) ===
  async getAllListings(filters?: { userId?: string; status?: string }) {
    const where: any = {};
    if (filters?.userId) where.userId = filters.userId;
    if (
      filters?.status &&
      ['active', 'inactive', 'pending', 'denied'].includes(filters.status)
    ) {
      where.status = filters.status;
    } else if (!filters?.userId) {
      where.status = 'active';
    }
    return this.prisma.listing.findMany({
      where,
      include: {
        user: {
          select: {
            id: true, name: true, email: true,
            avatarUrl: true, phone: true,
          },
        },
        images: true,
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // === Конкретне оголошення (id) (ВАШ КОД 1:1) ===
  async getListingById(id: string, userId?: string, userRole?: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true, name: true, email: true,
            avatarUrl: true, phone: true,
          },
        },
        images: true,
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!listing) throw new NotFoundException('Listing not found');

    if (listing.status !== 'active') {
      const isOwner = userId && listing.userId === userId;
      const isModerator = userRole && ['moderator', 'admin'].includes(userRole);
      if (!isOwner && !isModerator) {
        throw new NotFoundException('Listing not found');
      }
    }
    return listing;
  }

// === Конкретне оголошення (publicId) (⭐️ ФІНАЛЬНЕ ВИПРАВЛЕННЯ) ===
  async getListingByPublicUrl(slugId: string, userId?: string, userRole?: string) {
    
    // ⭐️ 1. НАДІЙНО "ВІДРІЗАЄМО" ОСТАННІ 10 СИМВОЛІВ
    // Ми знаємо з 'createListing', що nanoid(10) генерує 10 символів.
    const publicId = slugId.slice(-10); // Наприклад, "AkgH9YVqM-"

    // 2. Перевіряємо, що ми щось отримали (на випадок дивного URL)
    if (!publicId || publicId.length !== 10) {
      throw new NotFoundException('Listing not found (invalid URL format)');
    }

    // 3. ⭐️ ШУКАЄМО ЗА ЦИМИ 10 СИМВОЛАМИ
    const listing = await this.prisma.listing.findUnique({
      where: { publicId: publicId }, 
      include: {
        user: {
          select: {
            id: true, name: true, email: true,
            avatarUrl: true, phone: true,
          },
        },
        images: true,
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } }, 
      },
    });

    if (!listing) throw new NotFoundException('Listing not found'); 

    // ... (далі ваша логіка перевірки статусу - вона правильна)
    if (listing.status !== 'active') {
      const isOwner = userId && listing.userId === userId;
      const isModerator = userRole && ['moderator', 'admin'].includes(userRole);
      if (!isOwner && !isModerator) {
        throw new NotFoundException('Listing not found');
      }
    }
    return listing;
  }

  // === Створити оголошення (ОНОВЛЕНО ⭐️) ===
  async createListing(userId: string, dto: CreateListingDto) {
    // 1. Отримання даних для SEO
    let categoryName: string | null = null;
    let brandName: string | null = null;
    
    if (dto.categoryId) {
        const catData = await this.prisma.category.findUnique({
            where: { id: dto.categoryId },
            select: { name: true }
        });
        categoryName = catData?.name ?? null; 
    }
    if (dto.brandId) {
        const brandData = await this.prisma.brand.findUnique({
            where: { id: dto.brandId },
            select: { name: true }
        });
        brandName = brandData?.name ?? null; 
    }

    // 2. Генерація Title
    const seoTitle = generateSeoTitle(dto, categoryName || 'Товар', brandName);

    // 3. Генерація 'publicId' та 'slug'
    const publicId = nanoid(10); 
    const slug = slugify(dto.title, { /* ... */ });

    // 4. Визначення статусу
    const status = dto.status && ['pending', 'active'].includes(dto.status)
      ? dto.status
      : 'pending';

    const newListing = await this.prisma.listing.create({
      data: {
        // --- 1. Основні дані з DTO ---
        ...dto, 

        // --- 2. Перезаписуємо або додаємо обов'язкові/генеровані поля ---
        price: Number(dto.price),
        userId,
        status: status,
        views: 0, 
        seoTitle: seoTitle, 
        publicId: publicId,
        slug: slug,

        // ⭐️ --- 3. НОВІ АТРИБУТИ (JSON) (ВИРІШЕННЯ TS2339) --- ⭐️
        // Тепер 'dto.attributes' існує, бо ми додали його в 'create-listing.dto.ts'
        attributes: dto.attributes || {},

        // --- 4. Обробка 'images' (залишається вашою) ---
        images: Array.isArray(dto.images)
          ? {
              create: dto.images
                .filter((url) => url && url.trim() !== '')
                .map((url) => ({ url })),
            }
          : undefined,
      },
      include: {
        user: true,
        images: true,
        category: { select: { id: true, name: true } },
      },
    });

    // 5. Логіка індексації/модерації
    if (newListing.status === 'active') {
      await this.searchService.addToIndex(newListing);
      console.log(`✅ Оголошення ${newListing.id} активоване без модерації.`);
    } else {
      await this.moderationService.createQueueEntry(newListing.id, userId);
      console.log(`🕓 Оголошення ${newListing.id} відправлено на модерацію.`);
    }

    return newListing;
  }

  // === Оновити оголошення (⭐️ ОНОВЛЕНО ДЛЯ ВИРІШЕННЯ ПОМИЛКИ TS2322 ⭐️) ===
  async updateListing(listingId: string, userId: string, dto: UpdateListingDto) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });
    if (!listing || listing.userId !== userId) {
      throw new NotFoundException('Listing not found');
    }

    // ⭐️ --- 1. ПОЧАТОК ВИПРАВЛЕННЯ ДЛЯ TS2322 --- ⭐️
    // Ми відокремлюємо 'attributes' від решти DTO
    const { attributes: dtoAttributes, ...otherDtoData } = dto;

    // 'attributesToUpdate' матиме тип InputJsonValue | undefined
    let attributesToUpdate: Prisma.InputJsonValue | undefined = undefined;

    if (dtoAttributes) {
      // Якщо 'attributes' прийшли в DTO, ми "зливаємо" їх
      // 'listing.attributes' - це 'JsonValue' (яке може бути 'null')
      // Нам потрібно перетворити 'null' на '{}' для безпечного злиття
      const currentAttributes = (listing.attributes && typeof listing.attributes === 'object' && !Array.isArray(listing.attributes))
        ? (listing.attributes as Prisma.JsonObject)
        : {};

      attributesToUpdate = {
        ...currentAttributes,
        ...dtoAttributes,
      };
    }
    // ⭐️ --- КІНЕЦЬ ВИПРАВЛЕННЯ --- ⭐️


    const updated = await this.prisma.listing.update({
      where: { id: listingId },
      data: {
        // --- 1. Застосовуємо всі прості оновлення (title, price, city...)
        ...otherDtoData, 

        // --- 2. Передаємо наші безпечно оброблені 'attributes'
        attributes: attributesToUpdate, 
        
        // --- 3. Обробка 'images' (залишається вашою) ---
        images: dto.images
          ? {
              deleteMany: {},
              create: dto.images
                .filter((url) => url && url.trim() !== '')
                .map((url) => ({ url })),
            }
          : undefined,
      },
      include: {
        user: true,
        images: true,
        category: { select: { id: true, name: true } },
      },
    });

    if (updated.status === 'active') {
      await this.searchService.addToIndex(updated);
    }
    return updated;
  }

  // === Видалити оголошення (ВАШ КОД 1:1) ===
  async deleteListing(listingId: string, userId: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    }); 
    if (!listing || listing.userId !== userId)
      throw new NotFoundException('Listing not found');

    await this.prisma.listing.delete({ where: { id: listingId } });
    await this.searchService.removeFromIndex(listingId);
    return { success: true };
  }

  // === Змінити статус (ВАШ КОД 1:1) ===
  async updateStatus(listingId: string, userId: string, status: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });
    if (!listing || listing.userId !== userId) {
      throw new NotFoundException('Listing not found');
    }

    if (!['active', 'inactive'].includes(status)) {
      throw new Error('Invalid status update');
    }

    if (listing.status === 'denied' && status === 'active') {
         throw new Error('Cannot reactivate a denied listing');
    }
    
    if (listing.status === 'pending' && status === 'active') {
         throw new Error('Cannot manually activate a pending listing');
    }

    const updated = await this.prisma.listing.update({
      where: { id: listingId },
      data: { status },
      include: {
        user: true, 
        images: true,
        category: { select: { id: true, name: true } },
      },
   });

    if (updated.status === 'active') {
      await this.searchService.addToIndex(updated);
    } else {
       await this.searchService.removeFromIndex(updated.id);
    }
    return updated;
  }
}