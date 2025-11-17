import { Injectable, BadRequestException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as nsfw from 'nsfwjs';
import { createCanvas, loadImage } from 'canvas';
// 💡 'path' та 'fs' більше не потрібні, оскільки ми читаємо з буфера
import { PrismaService } from '../../prisma/prisma.service';
import { $Enums } from '@prisma/client';

@Injectable()
export class UploadsService {
  private model: nsfw.NSFWJS | null = null;

  constructor(private prisma: PrismaService) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    this.loadModel();
  }

  /** 🧠 Завантажуємо NSFW-модель один раз при старті */
  private async loadModel() {
    try {
      this.model = await nsfw.load(); 
      console.log('🧠 NSFWJS model loaded');
    } catch (err) {
      console.error('❌ Failed to load NSFWJS model:', err);
      this.model = null;
    }
  }

  /** 🗂️ Мапінг категорії NSFWJS → Prisma enum */
  private mapCategory(raw: string): $Enums.ModerationCategory {
    switch (raw.toLowerCase()) {
      case 'porn':
        return $Enums.ModerationCategory.PORN;
      case 'hentai':
        return $Enums.ModerationCategory.HENTAI;
      case 'sexy':
        return $Enums.ModerationCategory.SEXY;
      case 'neutral':
        return $Enums.ModerationCategory.NEUTRAL;
      default:
        return $Enums.ModerationCategory.OTHER;
    }
  }

  /** 🔹 Аналіз зображення (м'яка перевірка) */
  private async analyzeImage(file: Express.Multer.File) {
    if (!this.model) {
      console.log('NSFW model not ready, loading dynamically...');
      await this.loadModel();
      if (!this.model) throw new Error('NSFW model failed to load');
    }
    
    if (!file.buffer || file.buffer.length === 0) {
        throw new BadRequestException('File buffer is empty');
    }

    try {
      const img = await loadImage(file.buffer);
      const canvas = createCanvas(img.width, img.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const predictions = await this.model.classify(
        canvas as unknown as HTMLCanvasElement,
      );

      const top = predictions.sort((a, b) => b.probability - a.probability)[0];
      const score = top.probability;
      const category = top.className;

      let riskLevel: 'low' | 'pending' | 'high' = 'low';
      if (['Porn', 'Hentai', 'Sexy'].includes(category)) {
        if (score >= 0.8) riskLevel = 'high';
        else if (score >= 0.5) riskLevel = 'pending';
      }

      console.log(
        `🧠 NSFWJS → ${category} (${(score * 100).toFixed(
          1,
        )}%) → ${riskLevel.toUpperCase()}`,
      );

      return { score, category, riskLevel };
    } catch (error) {
      console.error('❌ Error during image analysis:', error.message);
      throw new Error(`Failed to analyze image: ${error.message}`);
    }
  }

  /** 🔹 Завантаження зображення ОГОЛОШЕННЯ + модерація */
  async uploadImage(
    file: Express.Multer.File,
    userId?: string,
  ): Promise<{ url: string; riskLevel: string }> {
    if (!file) throw new BadRequestException('Файл не завантажено');

    const analysis = await this.analyzeImage(file);

    const result: any = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'listings' }, // Ваша папка на Cloudinary
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );
      stream.end(file.buffer);
    });

    if (analysis.riskLevel !== 'low') {
      await this.prisma.moderationQueue.create({
        data: {
          fileUrl: result.secure_url,
          userId,
          score: analysis.score,
          category: this.mapCategory(analysis.category),
          riskLevel: analysis.riskLevel as $Enums.ModerationRisk,
          status: $Enums.ModerationStatus.pending,
        },
      });
      console.log(
        `⚠️ Added to moderation queue: ${result.secure_url} (${analysis.riskLevel})`,
      );
    }

    return { url: result.secure_url, riskLevel: analysis.riskLevel };
  }

  // 💡 === НОВИЙ МЕТОД ДЛЯ АВАТАРА (додано) === 💡
  /**
   * 🔹 Завантаження АВАТАРА (без NSFW, але з оптимізацією)
   */
  async uploadAvatar(
    file: Express.Multer.File,
  ): Promise<{ url: string }> {
    if (!file) throw new BadRequestException('Файл не завантажено');

    // Завантажуємо на Cloudinary, одразу створюючи ідеальну версію
    const result: any = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { 
          folder: 'avatars', // 👈 Окрема папка
          // 💡 Одразу робимо квадратний, круглий аватар 400x400
          // 💡 з фокусом на обличчі (g_face) та авто-якістю (q_auto, f_auto)
          transformation: [ 
            { width: 400, height: 400, crop: 'fill', gravity: 'face' },
            { radius: 'max' },
            { quality: 'auto', fetch_format: 'auto' }
        ]
        }, 
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );
      stream.end(file.buffer); // Надсилаємо буфер файлу
    });

    // Повертаємо лише URL, як очікує фронтенд
    return { url: result.secure_url };
  }
}