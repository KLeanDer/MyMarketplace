// src/modules/listings/dto/create-listing.dto.ts

import {
  IsString,
  IsNumber,
  IsBoolean,
  IsArray,
  IsUUID,
  IsOptional, 
  IsObject, // 👈 Додано
  MinLength,
  IsNotEmpty
} from 'class-validator';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  description: string;

  @IsNumber()
  @IsNotEmpty()
  price: number;

  @IsUUID()
  @IsNotEmpty()
  categoryId: string; 

  @IsOptional()
  @IsUUID()
  brandId?: string; 

  @IsString()
  @IsNotEmpty()
  city: string; 

  @IsString()
  @IsNotEmpty()
  condition: string; // new | used_like_new | etc.

  @IsOptional()
  @IsBoolean()
  isOriginal?: boolean;

  @IsOptional()
  @IsBoolean()
  deliveryAvailable?: boolean;

  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsArray()
  @IsNotEmpty()
  images: string[];
  
  @IsOptional()
  @IsString()
  status?: string; // 👈 Поле 'status' з вашого старого коду

  // ⭐️ === ВИРІШЕННЯ ПОМИЛКИ TS2339 === ⭐️
  @IsOptional()
  @IsObject()
  // Прийме об'єкт типу: {"mileage": 50000, "fuelType": "gasoline"}
  attributes?: Record<string, any>;
}