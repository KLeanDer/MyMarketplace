import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const auth = req.headers['authorization'] || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : auth;

    if (!token) throw new ForbiddenException('Missing token');

    const secret = process.env.JWT_SECRET || 'supersecret';
    try {
      const payload = jwt.verify(token, secret) as any;
      // Разрешаем только модераторам и админам
      if (payload.role === 'moderator' || payload.role === 'admin') {
        req.user = payload; // прокидываем в req.user
        return true;
      }
      throw new ForbiddenException('Access denied');
    } catch {
      throw new ForbiddenException('Invalid or expired token');
    }
  }
}
