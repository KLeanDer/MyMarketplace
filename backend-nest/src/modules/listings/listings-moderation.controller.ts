import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ListingsModerationService } from './listings-moderation.service';
import { ModeratorGuard } from '../auth/moderator.guard';
// 💡 1. Імпортуємо SearchService
import { SearchService } from '../search/search.service'; 

@Controller('moderation/listings')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class ListingsModerationController {
  constructor(
    private readonly moderationService: ListingsModerationService,
    // 💡 2. Ін'єктуємо SearchService
    private readonly searchService: SearchService, 
  ) {}

  @Get('queue')
  async getQueue() {
    return this.moderationService.getModerationQueue();
  }

  @Patch(':id/approve')
  async approve(@Param('id') id: string) {
    return this.moderationService.approveListing(id);
  }

  @Patch(':id/deny')
  async deny(@Param('id') id: string, @Body('reason') reason: string) {
    return this.moderationService.denyListing(
      id,
      reason || 'Violation of rules',
    );
  }

  // 💡 3. === ДОДАНО НОВИЙ ЕНДПОІНТ ===
  /**
   * GET /api/moderation/listings/admin/reindex-all
   * * Тимчасовий (або постійний) ендпоінт для примусової
   * повної переіндексації ВСІХ оголошень з Prisma в MeiliSearch.
   * Вирішує проблему відсутніх категорій у старих оголошеннях.
   */
  @Get('admin/reindex-all')
  async reindexAllListings() {
    console.log('--- ⚠️ ЗАПУЩЕНО ПОВНУ ПЕРЕІНДЕКСАЦІЮ ---');
    // Ми викликаємо метод 'reindexAll' прямо з 'searchService'
    return this.searchService.reindexAll();
  }
}