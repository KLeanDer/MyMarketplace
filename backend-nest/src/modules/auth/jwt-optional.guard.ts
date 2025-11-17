// src/auth/jwt-optional.guard.ts

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtOptionalGuard extends AuthGuard('jwt') {
  /**
   * Перевизначаємо метод handleRequest
   * Стандартний AuthGuard кидає помилку, якщо err або !user.
   * Ця версія просто повертає 'user', якщо він є, або 'null', якщо його немає.
   */
  handleRequest(err, user, info) {
    // Незалежно від помилки (напр. 'token expired', 'no token'),
    // ми просто повертаємо користувача, якщо він є, або null.
    // Це дозволяє запиту продовжитися, але req.user буде null.
    return user || null;
  }
}