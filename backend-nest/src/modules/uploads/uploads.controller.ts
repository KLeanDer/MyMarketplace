import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Req,
  BadRequestException, // 💡 Додано імпорт
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadsService } from './uploads.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  // === 1. ВАШ ІСНУЮЧИЙ МЕТОД (для фото оголошень) ===
  @UseGuards(JwtAuthGuard)
  @Post() // <-- Шлях: /api/uploads
  @UseInterceptors(FileInterceptor('image')) // 👈 'image' - ключ для фото оголошень
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    const userId = req.user?.id;

    if (!file) {
      throw new BadRequestException('Файл "image" не завантажено');
    }

    // Викликає метод з NSFW-перевіркою
    const result = await this.uploadsService.uploadImage(file, userId);

    return {
      url: result.url,
      riskLevel: result.riskLevel,
    };
  }

  // 💡 === 2. НОВИЙ МЕТОД (тільки для Аватарів) === 💡
  @Post('avatar') // <-- Новий шлях: /api/uploads/avatar
  @UseGuards(JwtAuthGuard) // 👈 Захищено
  @UseInterceptors(FileInterceptor('avatar')) // 👈 'avatar' - ключ з FormData
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Файл "avatar" не завантажено');
    }

    // Викликаємо новий, оптимізований метод сервісу
    return this.uploadsService.uploadAvatar(file);
  }
}