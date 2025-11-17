import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

// Імпортуємо всі три Guards
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtOptionalGuard } from '../auth/jwt-optional.guard';
import { ModeratorGuard } from '../auth/moderator.guard';

// Імпортуємо всі три сервіси
import { ListingsService } from './listings.service';
import { ListingsAnalyticsService } from './listings-analytics.service';
import { ListingsDiscoveryService } from './listings-discovery.service';

@Controller('listings')
export class ListingsController {
  constructor(
    private readonly listingsService: ListingsService,
    private readonly analyticsService: ListingsAnalyticsService,
    private readonly discoveryService: ListingsDiscoveryService,
  ) {}

  // === 🔍 Пошук (ОНОВЛЕНО ДЛЯ ПАГІНАЦІЇ) ===
  @Get('search')
  async search(
    @Query('q') q?: string,
    @Query('page') page: string = '1', 
    @Query('categoryId') categoryId?: string,
    @Query('categoryIds') categoryIds?: string,
    @Query('condition') condition?: string,
    @Query('city') city?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('delivery') delivery?: string,
    @Query('isOriginal') isOriginal?: string,
    @Query('sort') sort?: string,
  ) {
    const filters: string[] = [];

    if (categoryIds) {
      const ids = categoryIds.split(',').filter(Boolean);
      if (ids.length) {
        const ors = ids.map((id) => `categoryId = "${id}"`);
        filters.push(`(${ors.join(' OR ')})`);
      }
    } else if (categoryId) {
      filters.push(`categoryId = "${categoryId}"`);
    }

    if (condition) filters.push(`condition = "${condition}"`);
    if (city) filters.push(`city = "${city}"`);
    if (delivery === 'true') filters.push(`deliveryAvailable = true`);
    if (isOriginal === 'true') filters.push(`isOriginal = true`);
    if (minPrice) filters.push(`price >= ${Number(minPrice)}`);
    if (maxPrice) filters.push(`price <= ${Number(maxPrice)}`);

    const filterString = filters.length ? filters.join(' AND ') : undefined;

    let sortParam: string[] = [];
    if (sort === 'price_asc') sortParam = ['price:asc'];
    else if (sort === 'price_desc') sortParam = ['price:desc'];
    else sortParam = ['createdAt:desc'];

    console.log('🔎 MEILI FILTER:', filterString);
    
    return this.listingsService.searchService.search(
      q || '', 
      Number(page) || 1, 
      filterString,     
      sortParam       
    );
  }

  // === 🗂 Усі оголошення (залишається на listingsService) ===
  @Get()
  async getAll(
    @Query('userId') userId?: string,
    @Query('status') status?: string,
  ) {
    return this.listingsService.getAllListings({ userId, status });
}

  // === 🌍 Explore — (переїхав на discoveryService) ===
  @Get('explore')
  async getExplore(@Query('page') page = '1', @Query('limit') limit = '20') {
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    return this.discoveryService.getExploreListings(pageNum, limitNum);
  }

  // === 💡 Рекомендації (переїхав на discoveryService) ===
  @Get('recommendations')
  async getRecommendations(@Query('recentIds') recentIds?: string) {
    return this.discoveryService.getRecommendations(recentIds);
  }

  // === 🔥 Популярні (переїхав на discoveryService) ===
  @Get('popular/all')
  async getPopular() {
    return this.discoveryService.getPopularListings();
  }

  // === ⚡ Тренди тижня (переїхав на discoveryService) ===
  @Get('trending/week')
  async getTrendingWeek() {
    return this.discoveryService.getTrendingWeek();
  }

  // === 🧩 Схожі (переїхав на discoveryService) ===
  @Get('related/:id')
  async getRelated(@Param('id') id: string) {
    return this.discoveryService.getRelated(id);
  }

  // 💡 === НОВИЙ ЕНДПОІНТ "РОЗУМНИХ" ПІДКАЗОК === 💡
  @Get('suggest-category')
  async suggestCategory(@Query('title') title: string) {
    return this.listingsService.searchService.suggestCategory(title);
  }

  // 💡 === НОВИЙ ЕНДПОІНТ ДЛЯ ПЕРЕІНДЕКСАЦІЇ === 💡
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  @Get('admin/reindex-all')
  async reindexAllListings() {
    console.log('--- ⚠️ ЗАПУЩЕНО ПОВНУ ПЕРЕІНДЕКСАЦІЮ ---');
    return this.listingsService.searchService.reindexAll();
  }

  // ⭐️ =========================================================
  // ⭐️ НОВИЙ ПУБЛІЧНИЙ ЕНДПОІНТ для "гарних" URL
  // ⭐️ Шлях: /listings/view/prodam-noutbuk-kF4_sB-1oP
  // ⭐️ =========================================================
  @UseGuards(JwtOptionalGuard)
  @Get('view/:slugId')
  async getByPublicUrl(@Param('slugId') slugId: string, @Req() req: any) {
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    // Викликаємо новий метод сервісу 'getListingByPublicUrl'
    return this.listingsService.getListingByPublicUrl(slugId, userId, userRole);
  }
  // =========================================================


  // === 📄 Конкретне оголошення (за UUID, для адмінки/редагування) ===
  // Цей шлях залишається без змін і працює з 'uuid'
  @UseGuards(JwtOptionalGuard)
  @Get(':id')
  async getById(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    return this.listingsService.getListingById(id, userId, userRole);
}

  // === 👁 Додати перегляд (авторизований) (переїхав на analyticsService) ===
  // ❗️ Увага: цей шлях все ще використовує 'uuid'
  @UseGuards(JwtAuthGuard)
  @Post(':id/view')
  async addView(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.userId;
    return this.analyticsService.incrementViews(id, userId);
  }

  // === 👁 Додати перегляд (гість) (переїхав на analyticsService) ===
  // ❗️ Увага: цей шлях все ще використовує 'uuid'
  @Post(':id/view-public')
  async addPublicView(@Param('id') id: string) {
    return this.analyticsService.incrementViews(id);
  }

  // === ➕ Створити (залишається на listingsService) ===
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: any, @Body() dto: CreateListingDto) {
    return this.listingsService.createListing(req.user.userId, dto);
  }

  // === ✏️ Оновити (залишається на listingsService) ===
  // ❗️ Увага: цей шлях все ще використовує 'uuid'
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: UpdateListingDto,
  ) {
    return this.listingsService.updateListing(id, req.user.userId, dto);
  }

  // === 🔄 Змінити статус (залишається на listingsService) ===
  // ❗️ Увага: цей шлях все ще використовує 'uuid'
  @UseGuards(JwtAuthGuard)
  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Req() req: any,
    @Body('status') status: string,
  ) {
    return this.listingsService.updateStatus(id, req.user.userId, status);
  }

  // === ❌ Видалити (залишається на listingsService) ===
  // ❗️ Увага: цей шлях все ще використовує 'uuid'
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any) {
    return this.listingsService.deleteListing(id, req.user.userId);
  }
}