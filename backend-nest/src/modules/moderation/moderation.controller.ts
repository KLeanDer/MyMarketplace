// src/moderation/moderation.controller.ts
import { Controller, Get, Post, Param, Body, UseGuards, Patch } from '@nestjs/common';
import { ModerationService } from './moderation.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
// import { ModeratorGuard } from '../auth/moderator.guard'; // 👈 ВАЖЛИВО: Створіть такий Guard

@UseGuards(JwtAuthGuard /*, ModeratorGuard */) // 👈 ЗАХИСТІТЬ ЦІ РОУТИ!
@Controller('moderation')
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  /**
   * Ендпоінт для вашої адмін-панелі.
   * Повертає список оголошень на модерацію З УСІМА ДАНИМИ.
   */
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
    return this.moderationService.denyListing(id, reason || 'Violation of rules');
  }
}