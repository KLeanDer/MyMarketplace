import { Controller, Get, Query, Logger } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search-query.dto';

@Controller('search')
export class SearchController {
  private readonly logger = new Logger(SearchController.name);

  constructor(private readonly searchService: SearchService) {}

  /** 🔍 Пошук оголошень (ОНОВЛЕНО ДЛЯ ПАГІНАЦІЇ) */
  @Get()
  async search(
    @Query() query: SearchQueryDto,
    // 💡 1. Додаємо 'page' і 'sort' (яких не вистачало)
    @Query('page') page: string = '1',
    @Query('sort') sort?: string,
  ) {
    const { q, category, city, minPrice, maxPrice } = query;
    const filters: string[] = [];

    if (category) filters.push(`category.name = "${category}"`);
    if (city) filters.push(`city = "${city}"`);
    if (minPrice && !isNaN(+minPrice)) filters.push(`price >= ${+minPrice}`);
    if (maxPrice && !isNaN(+maxPrice)) filters.push(`price <= ${+maxPrice}`);

    const filterString = filters.length > 0 ? filters.join(' AND ') : undefined;

    // 💡 2. Додаємо логіку сортування (як у ListingsController)
    let sortParam: string[] = [];
    if (sort === 'price_asc') sortParam = ['price:asc'];
    else if (sort === 'price_desc') sortParam = ['price:desc'];
    else sortParam = ['createdAt:desc'];

    this.logger.debug(
      `🔎 (Legacy Search) query="${q || ''}" | filters=${filterString || 'none'}`
    );

    // 💡 3. Викликаємо 'search' з ПРАВИЛЬНИМИ аргументами (q, page, filters, sort)
    const results = await this.searchService.search(
      q || '', 
      Number(page) || 1, 
      filterString,
      sortParam
    );
    
    // 💡 4. Повертаємо об'єкт у правильному форматі
    return { 
      count: results.totalHits,  // 👈 Використовуємо 'totalHits', а не 'length'
      items: results.hits,       // 👈 Використовуємо 'hits'
      page: results.page,
      totalPages: results.totalPages
    };
  }

  /** 🔹 Ручна переіндексація бази */
  @Get('reindex')
  async reindex() {
    return this.searchService.reindexAll();
  }
}