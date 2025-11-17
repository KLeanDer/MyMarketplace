// prisma/seed.ts
import 'dotenv/config'; // ВАЖЛИВО: Цей рядок має бути першим!
import { PrismaClient } from '@prisma/client';
import { MeiliSearch } from 'meilisearch';

// --- 1. ІМПОРТ НАШИХ ДАНИХ ---
import { CategoryNode } from './seed-data/_definitions';
import { helpCategory } from './seed-data/categories/l1-help';
import { kidsCategory } from './seed-data/categories/l1-kids';
import { realEstateCategory } from './seed-data/categories/l1-real-estate';
import { transportCategory } from './seed-data/categories/l1-transport';
import { partsCategory } from './seed-data/categories/l1-parts';
import { jobsCategory } from './seed-data/categories/l1-jobs';
import { animalsCategory } from './seed-data/categories/l1-animals';
import { homeGardenCategory } from './seed-data/categories/l1-home-garden';
import { electronicsCategory } from './seed-data/categories/l1-electronics';
import { businessServicesCategory } from './seed-data/categories/l1-business-services';
import { fashionCategory } from './seed-data/categories/l1-fashion';
import { beautyCategory } from './seed-data/categories/l1-beauty';
import { hobbiesCategory } from './seed-data/categories/l1-hobbies';

// Імпорт логіки брендів
import { seedBrands } from './seed-data/brands/brand-relations';

const prisma = new PrismaClient();

// --- 2. ЗБИРАЄМО ГОЛОВНЕ ДЕРЕВО ---
const tree: CategoryNode[] = [
  realEstateCategory,
  transportCategory,
  partsCategory,
  electronicsCategory,
  fashionCategory,
  beautyCategory,
  kidsCategory,
  homeGardenCategory,
  hobbiesCategory,
  animalsCategory,
  jobsCategory,
  businessServicesCategory,
  helpCategory,
  {
    name: 'Віддам безкоштовно',
    slug: 'free',
    keywords: 'віддам безкоштовно, даром, отдам бесплатно, даром',
    popularity: 5,
  },
  {
    name: 'Обмін',
    slug: 'swap',
    keywords: 'обмін, бартер, обмен',
    popularity: 4,
  },
];

type MeiliDoc = {
  id: string; // ID з бази Prisma
  name: string;
  slug: string;
  keywords: string | null;
  popularity: number;
};

// --- 3. ФУНКЦІЇ СТВОРЕННЯ ---

/**
 * Рекурсивна функція для створення категорій у Prisma
 * та збору ВСІХ вузлів для MeiliSearch.
 */
async function createCategory(
  cat: CategoryNode,
  parentId: string | null,
  meiliCategoriesDocs: MeiliDoc[],
) {
  const created = await prisma.category.create({
    data: {
      name: cat.name,
      slug: cat.slug,
      parentId,
      keywords: cat.keywords,
      popularity: cat.popularity || 0,
    },
  });

  // Додаємо в MeiliSearch АБСОЛЮТНО ВСІ категорії (і батьків, і листя)
  meiliCategoriesDocs.push({
    id: created.id,
    name: created.name,
    slug: created.slug,
    keywords: created.keywords,
    popularity: created.popularity || 0,
  });

  // Якщо є 'діти', йдемо в рекурсію
  if (cat.children?.length) {
    for (const child of cat.children) {
      await createCategory(child, created.id, meiliCategoriesDocs);
    }
  }
  return created;
}

/**
 * Функція для наповнення MeiliSearch
 */
async function seedMeiliSearch(categories: MeiliDoc[]) {
  console.log('🤖 Починаю наповнення MeiliSearch...');

  const host = process.env.MEILI_HOST || 'http://127.0.0.1:7700';
  const apiKey = process.env.MEILI_MASTER_KEY;

  if (!apiKey) {
    console.error(
      '❌ Фатальна помилка: MEILI_MASTER_KEY не знайдено в .env файлі.',
    );
    return;
  }

  const client = new MeiliSearch({ host: host, apiKey: apiKey });
  const indexName = 'categories';
  const index = client.index(indexName);

  try {
    // 1. Чистимо індекс
    await index.deleteAllDocuments();

    // 2. Додаємо документи
    // (Прибираємо зайвий .map(), оскільки 'categories' вже у правильному форматі)
    const res = await index.addDocuments(categories, { primaryKey: 'id' });
    console.log(
      `...додано ${categories.length} категорій в MeiliSearch (taskUid: ${res.taskUid})`,
    );

    // 3. НАЛАШТУВАННЯ РАНЖУВАННЯ ТА ІНДЕКСУ
    await index.updateSettings({
      searchableAttributes: ['name', 'keywords'],
      filterableAttributes: ['slug'],
      sortableAttributes: [
        'name',
        'popularity', // Дозволяємо сортувати за популярністю
      ],
      // ⭐️⭐️⭐️ ГОЛОВНЕ ВИПРАВЛЕННЯ ⭐️⭐️⭐️
      // Ставимо 'popularity:desc' ПЕРЕД 'attribute'
      rankingRules: [
        'words',
        'typo',
        'proximity',
        'popularity:desc', // <--- ПРАВИЛЬНЕ МІСЦЕ
        'attribute',
        'sort',
        'exactness',
      ],
    });
    console.log(`✅ Індекс MeiliSearch '${indexName}' успішно налаштовано.`);
  } catch (e: any) {
    console.error(`❌ Помилка під час наповнення MeiliSearch:`, e.message);
  }
}

// --- 4. ГОЛОВНА ФУНКЦІЯ ---
async function main() {
  console.log('🌱 Починаю наповнення бази даних STP...');

  // 1. Чистимо Prisma
  await prisma.categoryBrand.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  console.log("🧹 Видалив старі категорії, бренди та зв'язки з Prisma");

  const meiliCategoriesDocs: MeiliDoc[] = [];

  // 2. Створюємо категорії в Prisma
  for (const cat of tree) {
    await createCategory(cat, null, meiliCategoriesDocs);
  }
  console.log(
    `✅ Створено ${meiliCategoriesDocs.length} категорій в Prisma (включно з батьківськими).`,
  );

  // 3. Створюємо Бренди та Зв'язки в Prisma
  await seedBrands(prisma);

  // 4. АВТОМАТИЧНЕ ЗБАГАЧЕННЯ КЛЮЧОВИХ СЛІВ
  console.log('🔥 Починаю збагачення ключових слів для MeiliSearch...');

  // Завантажуємо ВСІ зв'язки {categoryId, brand} з бази
  const allRelations = await prisma.categoryBrand.findMany({
    include: {
      brand: { select: { name: true, keywords: true } },
    },
  });

  // Створюємо мапу: { categoryId => "ключові слова бренду" }
  const brandKeywordsMap = new Map<string, string>();
  for (const rel of allRelations) {
    const brandWords = `${rel.brand.name} ${rel.brand.keywords || ''}`;
    const existingWords = brandKeywordsMap.get(rel.categoryId) || '';
    brandKeywordsMap.set(
      rel.categoryId,
      (existingWords + ' ' + brandWords).trim(),
    );
  }

  // Проходимо по наших категоріях і збагачуємо їх
  let enrichedCount = 0;
  for (const doc of meiliCategoriesDocs) {
    const directKeywords = brandKeywordsMap.get(doc.id) || '';

    if (directKeywords) {
      doc.keywords = (doc.keywords || '') + ' ' + directKeywords.trim();
      enrichedCount++;
    }
  }
  console.log(
    `✅ Збагачено ${enrichedCount} категорій ключовими словами брендів.`,
  );

  // 5. Відправляємо збагачені дані в MeiliSearch
  await seedMeiliSearch(meiliCategoriesDocs);

  console.log('🏁 Наповнення завершено.');
}

// --- 5. ЗАПУСК ---
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });