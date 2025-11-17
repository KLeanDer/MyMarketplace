// src/modules/listings/dto/update-listing.dto.ts

import {
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  IsArray,
  IsUUID,
  IsObject, // 👈 Додано
} from 'class-validator';

export class UpdateListingDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional() // 👈 Додано brandId
  @IsUUID()
  brandId?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  condition?: string; 

  @IsOptional()
  @IsBoolean()
  isOriginal?: boolean;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @IsOptional()
  @IsBoolean()
  deliveryAvailable?: boolean;

  @IsOptional()
  @IsBoolean()
  isPromoted?: boolean;

  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsArray()
  images?: string[];

  // ⭐️ === ДОДАНО ПОЛЕ 'ATTRIBUTES' === ⭐️
  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;
}