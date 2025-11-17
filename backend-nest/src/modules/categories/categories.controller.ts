// src/categories/categories.controller.ts

import { Controller, Get, Param, NotFoundException } from '@nestjs/common'; // 💡 Додано Param та NotFoundException
import { CategoriesService, BrandDTO } from './categories.service'; // 💡 Припускаємо, що ми імпортуємо BrandDTO

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * GET /api/categories
   * Повертає повне дерево категорій
   */
  @Get()
  getTree() {
    return this.categoriesService.getCategoryTree();
  }

  // 💡 === НОВИЙ ЕНДПОІНТ: Отримати марки за ID категорії ===
  /**
   * GET /api/categories/:id/brands
   * @param id ID категорії (наприклад, 'smartphones-uuid')
   */
  @Get(':id/brands')
  async getBrandsByCategoryId(@Param('id') id: string): Promise<BrandDTO[]> {
    const brands = await this.categoriesService.getBrandsByCategoryId(id);
    
    // Можна додати перевірку, але простіше повернути порожній масив, якщо брендів немає
    if (!brands || brands.length === 0) {
      // Можна повернути 404, але часто краще повернути 200 [] для зручності фронтенду
      return []; 
    }
    
    return brands;
  }
}