// prisma/seed-data/brands/brand-relations.ts

import { PrismaClient, Prisma } from '@prisma/client';
import { brandsData } from './brands-data';

export async function seedBrands(prisma: PrismaClient) {
  console.log('--- 🛒 Наповнення марок та зв\'язків ---');

  // 1. Очищення старих марок та зв'язків
  await prisma.categoryBrand.deleteMany();
  await prisma.brand.deleteMany();
  console.log('🧹 Видалено старі марки та зв\'язки.');

  // 2. ⭐️⭐️⭐️ ВИПРАВЛЕНИЙ БЛОК: Створюємо бренди з sortOrder ⭐️⭐️⭐️
  console.log('🌱 Починаю наповнення Брендів...');
  
  const createdBrands: { [slug: string]: { id: string; name: string; slug: string } } = {};
  let i = 0; // Створюємо лічильник

  for (const data of brandsData) {
    // Створюємо бренд
    const brand = await prisma.brand.create({
      data: {
        name: data.name,
        slug: data.slug,
        keywords: data.keywords,
        sortOrder: i, // ⭐️ ЗАПИСУЄМО ІНДЕКС СОРТУВАННЯ
      },
      // Обираємо лише потрібні поля для DTO
      select: { id: true, name: true, slug: true } 
    });
    
    // Додаємо в об'єкт для подальшого використання у кроці 5
    createdBrands[brand.slug] = brand; 
    i++; // Збільшуємо лічильник
  }
  
  console.log(`✅ Створено ${i} брендів.`);
  // ⭐️⭐️⭐️ КІНЕЦЬ ВИПРАВЛЕНОГО БЛОКУ ⭐️⭐️⭐️

  // 3. Знаходимо ID необхідних категорій
  const cats = await prisma.category.findMany({ select: { id: true, slug: true } });
  const catMap = cats.reduce((acc, cat) => ({ ...acc, [cat.slug]: cat.id }), {} as { [slug: string]: string });

  const relations: Prisma.CategoryBrandCreateManyInput[] = [];

  // 4. Функція для додавання зв'язків
  const addRelations = (brandSlug: string, categorySlugs: string[]) => {
    categorySlugs.forEach(catSlug => {
      if (catMap[catSlug] && createdBrands[brandSlug]) {
        relations.push({
          categoryId: catMap[catSlug],
          brandId: createdBrands[brandSlug].id
        });
      } else {
        if (!catMap[catSlug]) console.warn(`⚠️ Не знайдено категорію зі slug: ${catSlug}`);
        if (!createdBrands[brandSlug]) console.warn(`⚠️ Не знайдено бренд зі slug: ${brandSlug}`);
      }
    });
  };

  // 5. ЛОГІКА ЗВ'ЯЗКІВ
  // (Ваш код зв'язків тут залишається без змін)
  
  // 5.1. Електроніка
  addRelations('apple', ['smartphones', 'laptops', 'tablets', 'smart-watches']);
  addRelations('samsung', ['smartphones', 'laptops', 'tablets', 'smart-watches', 'tvs']);
  addRelations('xiaomi', ['smartphones', 'tablets', 'smart-watches', 'electric-kick-scooters']);
  addRelations('huawei', ['smartphones', 'laptops', 'tablets']);
  addRelations('dell', ['laptops', 'monitors', 'desktops']);
  addRelations('hp', ['laptops', 'monitors', 'desktops', 'office-equipment']);
  addRelations('acer', ['laptops', 'monitors', 'desktops']);
  addRelations('asus', ['laptops', 'monitors', 'desktops', 'components', 'smartphones']);

  // 5.2. Авто
  const carSlugs = [
    'acura', 'alfa-romeo', 'audi', 'bmw', 'bentley', 'bugatti', 'buick', 'cadillac', 
    'chevrolet', 'chrysler', 'citroen', 'dacia', 'daewoo', 'dodge', 'ferrari', 'fiat', 
    'ford', 'genesis', 'gmc', 'honda', 'hummer', 'hyundai', 'infiniti', 'jaguar', 
    'jeep', 'kia', 'lamborghini', 'lancia', 'land-rover', 'lexus', 'lincoln', 'lotus', 
    'maserati', 'maybach', 'mazda', 'mclaren', 'mercedes', 'mg', 'mini', 'mitsubishi', 
    'nissan', 'opel', 'peugeot', 'polestar', 'pontiac', 'porsche', 'renault', 
    'rolls-royce', 'saab', 'seat', 'skoda', 'smart', 'ssangyong', 'subaru', 
    'suzuki', 'tesla', 'toyota', 'volkswagen', 'volvo', 'zaz', 'lada'
  ];
  carSlugs.forEach(slug => {
    addRelations(slug, ['cars']); // Тільки до 'cars'
  });
  addRelations('bmw', ['motorcycles']);
  addRelations('mercedes', ['trucks', 'buses']);
 
  const autoPartL3Slugs = [
    'engine', 'suspension', 'body-parts', 'transmission', 'braking-system', 
    'fuel-system', 'lighting', 'electrical-parts', 'filters', 'interior-parts', 
    'climate-control', 'exhaust-system', 'steering', 'ignition-system', 
    'air-supply', 'auto-glass', 'wipers-washers', 'lpg-equipment', 
    'other-auto-parts'
  ];
  carSlugs.forEach(slug => {
    addRelations(slug, autoPartL3Slugs);
  });

  carSlugs.forEach(slug => {
    addRelations(slug, [
      'tires', 'disks', 'wheels-assembled', 'hubcaps', // L3 в tires-wheels
      'oils-chemicals', // L2 Кінцева
      'accessories-tuning', // L2 Кінцева
      'auto-disassembly', // L2 Кінцева
      'car-audio', 'dvr', 'security-systems', 'gps-navigators' // L3 в auto-electronics
    ]);
  });

  // 5.3. Мода
  addRelations('nike', ['women-clothing', 'men-clothing', 'women-shoes', 'men-shoes', 'accessories']);
  addRelations('adidas', ['women-clothing', 'men-clothing', 'women-shoes', 'men-shoes', 'accessories']);
  addRelations('puma', ['women-clothing', 'men-clothing', 'women-shoes', 'men-shoes']);
  addRelations('zara', ['women-clothing', 'men-clothing']);

  // 5.4. Побут
  addRelations('bosch', ['large-kitchen-appliances', 'small-kitchen-appliances', 'cleaning-appliances', 'laundry-appliances', 'power-tools']);
  addRelations('lg', ['tvs', 'large-kitchen-appliances', 'laundry-appliances', 'climate-control']);

  // 6. Записуємо зв'язки в базу
  await prisma.categoryBrand.createMany({
    data: relations,
    skipDuplicates: true, 
  });
  console.log(`✅ Створено ${relations.length} зв'язків брендів з категоріями.`);
}