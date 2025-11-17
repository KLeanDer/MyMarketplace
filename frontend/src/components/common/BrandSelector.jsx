import { useState, useEffect, memo } from 'react';
import axios from 'axios';
// 💡 1. Додано ChevronDown для вирішення ReferenceError
import { ChevronDown, Loader2, Zap } from 'lucide-react'; 

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

// 💡 Helper-функція для безпечного отримання URL
const getBrandsUrl = (categoryId) => 
  `${API_BASE}/api/categories/${categoryId}/brands`;

/**
 * @param {string} categoryId - ID обраної категорії
 * @param {string} value - Поточний обраний brandId
 * @param {function} onChange - Функція для оновлення brandId
 */
function BrandSelector({ categoryId, value, onChange }) {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // 1. Скидаємо список, якщо категорія змінилася або зникла
    if (!categoryId) {
      setBrands([]);
      // 💡 2. ВИПРАВЛЕННЯ ЦИКЛУ: Скидаємо значення марки ТІЛЬКИ якщо воно було встановлено
      if (value !== null && value !== '') {
        onChange(null); 
      }
      return;
    }

    const fetchBrands = async () => {
      setLoading(true);
      try {
        const url = getBrandsUrl(categoryId);
        // 💡 3. Передаємо токен, якщо він є (хоча, ймовірно, ендпоінт публічний)
        const token = localStorage.getItem("token");
        
        const { data } = await axios.get(url, {
           headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        
        if (data && data.length > 0) {
          setBrands(data);
        } else {
          setBrands([]);
          // 💡 4. Скидаємо значення, якщо марки зникли, для чистоти форми
          onChange(null); 
        }
      } catch (err) {
        console.error("Failed to fetch brands:", err);
        setBrands([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
    
  // 💡 5. ВИПРАВЛЕННЯ ЦИКЛУ: 
  // Цей ефект повинен спрацьовувати ТІЛЬКИ при зміні categoryId.
  // 'onChange' та 'value' прибираємо із залежностей, щоб уникнути loop.
  // Або додаємо 'value', але тоді маємо керувати 'value' дуже обережно. 
  // Найбезпечніше:
  }, [categoryId]); 

  // Якщо марок немає, не показуємо нічого
  if (!categoryId || (!loading && brands.length === 0)) {
    return null;
  }

  return (
    <div className="mt-4">
      <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
        <Zap size={18} /> Марка / Бренд (Опціонально)
      </label>
      
      <div className="relative">
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)} // 👈 Тут оновлюємо brandId
          disabled={loading}
          className="w-full border border-neutral-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all pr-9 appearance-none"
        >
          <option value="">
            {loading ? "Завантаження марок..." : "Обрати марку"}
          </option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
        {/* 💡 6. ChevronDown ТЕПЕР ІМПОРТОВАНО */}
        <ChevronDown size={16} className="absolute right-3 top-3.5 text-neutral-400 pointer-events-none" />
      </div>
      
      {loading && (
        <div className="absolute inset-0 bg-white/70 rounded-xl flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-indigo-500" />
        </div>
      )}
    </div>
  );
}

export default memo(BrandSelector);