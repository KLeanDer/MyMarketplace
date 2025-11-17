import { IsOptional, IsString, IsNumberString } from 'class-validator';

/**
 * DTO для параметров поиска объявлений.
 * Все поля необязательные — можно искать по любому сочетанию.
 */
export class SearchQueryDto {
  /** Текстовый запрос */
  @IsOptional()
  @IsString()
  q?: string;

  /** Название категории (из Meilisearch: category.name) */
  @IsOptional()
  @IsString()
  category?: string;

  /** Город */
  @IsOptional()
  @IsString()
  city?: string;

  /** Минимальная цена (число в строке) */
  @IsOptional()
  @IsNumberString()
  minPrice?: string;

  /** Максимальная цена (число в строке) */
  @IsOptional()
  @IsNumberString()
  maxPrice?: string;
}
