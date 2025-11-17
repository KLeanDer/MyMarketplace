// src/categories/categories.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

// 💡 1. ДОДАНО 'EXPORT': (щоб контролер "бачив" цей тип)
export type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  keywords: string | null;
  children: CategoryNode[];
};

// 💡 2. ТИП ДЛЯ БРЕНДІВ
export type BrandDTO = {
    id: string;
    name: string;
    slug: string;
};

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  /**
   * === 🌳 Отримати повне дерево категорій ===
   */
  async getCategoryTree(): Promise<CategoryNode[]> {
    const allCategories = await this.prisma.category.findMany({
      // 💡 ВАЖЛИВО: Переконайтеся, що ви обираєте 'keywords'
      select: { 
        id: true, 
        name: true, 
        slug: true, 
        parentId: true, 
        keywords: true 
      }
    });

    const buildTree = (parentId: string | null = null): CategoryNode[] => {
      return allCategories
        .filter((cat) => cat.parentId === parentId)
        .map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          keywords: cat.keywords,
          children: buildTree(cat.id), 
        }));
    };

    return buildTree(null);
  }

  /**
   * === 💡 НОВИЙ МЕТОД: Отримати марки за ID категорії ===
   * Повертає список марок, які доступні для даної категорії, 
   * використовуючи таблицю CategoryBrand.
   */
  async getBrandsByCategoryId(categoryId: string): Promise<BrandDTO[]> {
    if (!categoryId) return [];
    
    // 1. Знаходимо всі записи Brand, пов'язані з цим categoryId
    const results = await this.prisma.categoryBrand.findMany({
      where: { categoryId },
      select: {
        brand: { // 2. Нас цікавить лише сама модель Brand
          select: {
            id: true,
            name: true,
            slug: true,
          }
        }
      },
      // ⭐️⭐️⭐️ ВАШЕ ВИПРАВЛЕННЯ ТУТ ⭐️⭐️⭐️
      // Замінюємо сортування за 'name' на сортування за 'sortOrder'
      orderBy: { 
        brand: { 
          sortOrder: 'asc' // <--- ОСЬ ЗМІНА
        } 
      } 
    });

    // 3. Повертаємо простий масив об'єктів Brand
    return results.map(r => r.brand);
  }
}