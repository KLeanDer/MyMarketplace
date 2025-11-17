import { AttributeDefinition } from './_types';
import { carsAttributes } from './cars.attributes';
import { smartphonesAttributes } from './smartphones.attributes';

// Головний об'єкт, який буде використовувати наш API
// Ключ - це 'slug' категорії
export const categoryAttributes: Record<string, AttributeDefinition[]> = {
  'cars': carsAttributes,
  'smartphones': smartphonesAttributes,
  
  // Додайте сюди 'laptops': laptopsAttributes, коли створите файл
};