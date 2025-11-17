// src/modules/auth/decorators/public.decorator.ts

import { SetMetadata } from '@nestjs/common';

// Ми створюємо "ключ", за яким наш AuthGuard буде шукати цей декоратор
export const IS_PUBLIC_KEY = 'isPublic';

// Ми створюємо сам декоратор @Public()
// Все, що він робить - це прикріплює метадані { isPublic: true } до маршруту
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);