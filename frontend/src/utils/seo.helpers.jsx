// src/utils/seo.helpers.jsx

import { Helmet } from 'react-helmet-async'; // 👈 1. ВИПРАВЛЕННЯ: Додано імпорт Helmet

/**
 * Генерує Schema.org JSON-LD для мікророзмітки оголошення.
 * @param {object} listing - Об'єкт оголошення з усіма деталями (brand, price, images, etc.)
 * @returns {string} - Рядок JSON-LD
 */
export function generateSchema(listing) {
  if (!listing) return null;

  // Визначення стану товару згідно Schema.org
  const condition = listing.condition === 'new' ? 'NewCondition' : 'UsedCondition';
  const itemCondition = `https://schema.org/${condition}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": listing.seoTitle || listing.title,
    "description": listing.description ? listing.description.substring(0, 500) + '...' : listing.title,
    
    // image
    "image": listing.images?.map(img => img.url), 
    
    "brand": {
      "@type": "Brand",
      "name": listing.brand?.name || "Невідомий" 
    },
    
    "offers": {
      "@type": "Offer",
      "priceCurrency": "UAH",
      "price": listing.price,
      "itemCondition": itemCondition,
      // Припускаємо, що оголошення активне, якщо його статус 'active'
      "availability": listing.status === 'active' 
                      ? "https://schema.org/InStock" 
                      : "https://schema.org/OutOfStock"
    }
  };
  
  return JSON.stringify(schema);
}

/**
 * Компонент-обгортка для додавання всіх SEO-тегів і JSON-LD.
 * @param {object} listing - Об'єкт оголошення
 */
export function ListingSeoTags({ listing }) {
    if (!listing) return null;
    
    const jsonLd = generateSchema(listing);
    
    return (
        <Helmet> {/* 👈 2. Тепер Helmet існує */}
            {/* Основні SEO-теги */}
            <title>{listing.seoTitle || listing.title}</title>
            <meta name="description" content={listing.description.substring(0, 150)} />
            
            {/* Мікророзмітка Schema.org */}
            <script 
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd }} 
            />
        </Helmet>
    );
}