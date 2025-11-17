// src/favorites/favorites.controller.ts
import { Controller, Post, Delete, Param, Req, UseGuards, Get } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FavoritesService } from './favorites.service';

@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get('my')
  async getMyFavorites(@Req() req: any) {
    return this.favoritesService.getMyFavorites(req.user.userId);
  }

  @Post(':listingId')
  async addFavorite(@Param('listingId') listingId: string, @Req() req: any) {
    return this.favoritesService.addFavorite(req.user.userId, listingId);
  }

  @Delete(':listingId')
  async removeFavorite(@Param('listingId') listingId: string, @Req() req: any) {
    return this.favoritesService.removeFavorite(req.user.userId, listingId);
  }
}