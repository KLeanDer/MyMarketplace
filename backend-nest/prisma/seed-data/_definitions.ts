// prisma/seed-data/_definitions.ts

/**
 * Описує структуру одного вузла категорії.
 * Кожен L1-файл буде експортувати об'єкт цього типу.
 */
export type CategoryNode = {
  name: string;
  slug: string;
  keywords: string;
  popularity?: number; // ⭐️ ДОДАНО
  children?: CategoryNode[];
};

/**
 * Описує структуру для даних про бренди.
 */
export type BrandData = {
  name: string;
  slug: string;
  keywords: string;
};