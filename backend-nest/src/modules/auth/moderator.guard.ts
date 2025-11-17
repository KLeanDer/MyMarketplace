// src/auth/moderator.guard.ts

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Цей Guard перевіряє, чи має користувач роль 'moderator' або 'admin'.
 * ВАЖЛИВО: Цей Guard має *завжди* використовуватися ПІСЛЯ `JwtAuthGuard`,
 * оскільки він покладається на те, що `req.user` вже існує.
 */
@Injectable()
export class ModeratorGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Отримуємо об'єкт запиту (request)
    const request = context.switchToHttp().getRequest();

    // Отримуємо користувача, якого додав JwtAuthGuard
    const user = request.user;

    // Перевіряємо, чи існує користувач і чи має він необхідну роль
    if (user && (user.role === 'moderator' || user.role === 'admin')) {
      // 1. Користувач існує
      // 2. Роль користувача - 'moderator' АБО 'admin'
      return true; // 👋 Доступ дозволено
    }

    // Якщо у користувача немає ролі або роль 'user', кидаємо помилку
    throw new ForbiddenException('Access denied. Moderator rights required.');
  }
}