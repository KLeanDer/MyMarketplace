import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
// ⭐️ 1. Імпортуйте ключ, який ми щойно створили
import { IS_PUBLIC_KEY } from './decorators/public.decorator'; 

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  
  // ⭐️ 2. "Інжектуйте" Reflector, щоб ми могли читати метадані
  constructor(private reflector: Reflector) {
    super();
  }

  // ⭐️ 3. Перевизначте метод canActivate
  canActivate(context: ExecutionContext) {
    // 4. Перевіряємо, чи є на маршруті наш декоратор @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // 5. Якщо маршрут публічний (@Public() є) - пропускаємо перевірку токена
      return true;
    }

    // 6. Якщо маршрут не публічний - запускаємо стандартну перевірку JWT
    return super.canActivate(context);
  }
}