import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private prisma: PrismaService) {}

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    });
  }

  async createUser(data: { name: string; email: string; password: string; phone?: string }) {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password, 
        phone: data.phone ?? null,
      },
    });
  }

  /**
   * 💡 === ВИПРАВЛЕНО: Додано обробку P2002 та безпечну перевірку target === 💡
   */
  async updateProfile(userId: string, dto: UpdateUserDto) {
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: dto, 
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          about: true,
          avatarUrl: true,
          // Додаємо всі поля, які ми оновлюємо на фронтенді:
          telegram: true,
          instagram: true,
          website: true,
          role: true, // Також корисно для AccountLayout
          createdAt: true,
        },
      });
      return updatedUser;

    } catch (error) {
      // 1. Перевіряємо, чи це помилка "Unique constraint"
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        
        // 2. Безпечно витягуємо 'target' та приводимо до типу string[]
        const targetFields = error.meta?.target as string[] | undefined;
        
        if (Array.isArray(targetFields)) {
          
          // 3. Перевіряємо, чи поле 'phone' спричинило помилку
          if (targetFields.includes('phone')) {
            this.logger.warn(`Failed profile update: Phone already taken.`);
            throw new BadRequestException('Цей номер телефону вже зайнятий іншим користувачем.');
          }
          
          // 4. Логіка для email (ми її залишаємо для повноти)
          if (targetFields.includes('email')) {
            this.logger.warn(`Failed profile update: Email already taken.`);
            // 💡 Примітка: Ви можете додати 'email' до вашого DTO, якщо це потрібно!
            throw new BadRequestException('Ця електронна пошта вже зайнята іншим користувачем.');
          }
        }
      }

      // 5. Для всіх інших непередбачених помилок
      this.logger.error(error, `Failed to update profile for user ${userId}`);
      throw new InternalServerErrorException('Не вдалося оновити профіль.');
    }
  }
}