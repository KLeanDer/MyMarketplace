import { Controller, Get, Post, Param, Req, UseGuards } from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
// ⭐️ 1. Імпортуємо Public
import { Public } from '../auth/decorators/public.decorator';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly service: RecommendationsService) {}

  // 🔹 сохраняем факт просмотра
  // ⭐️ 2. Робимо цей ендпоінт "опціонально захищеним"
  // Він не буде кидати 401, якщо юзера немає
  @Public() // Дозволяє гостям
  @UseGuards(JwtAuthGuard) // Але намагається прочитати юзера, якщо він є
  @Post('view/:listingId')
  async addView(@Req() req, @Param('listingId') listingId: string) {
    const userId = req.user?.id || null; // Тепер req.user опціональний
    return this.service.addView(userId, listingId);
  }

  // 🔹 нещодавно переглянуті (ЗАЛИШАЄМО ПРИВАТНИМ, бо це персональна історія)
  @UseGuards(JwtAuthGuard)
  @Get('recent-viewed') // 👈 Краще перейменувати, щоб не плутати
  async recent(@Req() req) {
    return this.service.getRecentlyViewed(req.user.id);
  }

  // 🔹 Найновіші (публічні, те, що ви називали /recent)
  // ⭐️ 3. Створюємо НОВИЙ публічний ендпоінт, який ви, ймовірно, мали на увазі
  @Public()
  @Get('recent') // 👈 Тепер цей /recent ПУБЛІЧНИЙ
  async getRecentAddedListings() {
    // ⭐️ Вам потрібно буде створити цей метод у сервісі,
    // наприклад, 'findRecentlyAdded()'
    // return this.service.findRecentlyAdded();
    
    // Або, як тимчасове рішення, просто повертаємо 'smart'
    return this.service.getSmartRecommendations(null); 
  }

  // 🔹 умные рекомендации (гости + юзеры)
  @Public()
  @UseGuards(JwtAuthGuard) // Також робимо опціональним
  @Get('smart')
  async smart(@Req() req) {
    const userId = req.user?.id || null;
    return this.service.getSmartRecommendations(userId);
  }
}