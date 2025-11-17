// frontend/src/components/common/Filters/FiltersPanel.jsx

import { useEffect, useState } from "react";
// 💡 1. 'useMemo' більше не потрібен
import {
  Search,
  MapPin,
  PackageCheck,
  Truck,
  X,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import CategorySelector from "@components/common/CategorySelector";

// ... (useDebouncedValue залишається без змін)
function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function FiltersPanel({ initial = {}, onChange = () => {}, className = "" }) {
  // 💡 2. Ми залишаємо всі ваші 'useState' - це ідеально
  const [q, setQ] = useState(initial.q || "");
  const [category, setCategory] = useState(null);
  const [city, setCity] = useState(initial.city || "");
  const [minPrice, setMinPrice] = useState(initial.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice || "");
  const [condition, setCondition] = useState(initial.condition || "");
  const [delivery, setDelivery] = useState(!!initial.delivery);
  const [isOriginal, setIsOriginal] = useState(!!initial.isOriginal);
  // 💡 'sort' тут не потрібен, ним керує SearchPage

  const debouncedQ = useDebouncedValue(q, 400);

  // 💡 3. ПОВНІСТЮ ЗМІНЕНО:
  // Ми більше не використовуємо 'useMemo' + 'useEffect' для створення циклу.
  // Замість цього, ми викликаємо 'onChange' ВРУЧНУ, коли щось змінюється.
  useEffect(() => {
    // Збираємо параметри ТІЛЬКИ коли щось реально змінилося
    const p = {};
    if (debouncedQ) p.q = debouncedQ;
    if (category?.subIds?.length) p.categoryIds = category.subIds.join(",");
    if (city) p.city = city;
    if (minPrice) p.minPrice = minPrice;
    if (maxPrice) p.maxPrice = maxPrice;
    if (condition) p.condition = condition;
    if (delivery) p.delivery = "true";
    if (isOriginal) p.isOriginal = "true";
    
    // Викликаємо onChange (який оновить 'localFilters' у SearchPage)
    onChange(p);
  }, [
    debouncedQ,
    category,
    city,
    minPrice,
    maxPrice,
    condition,
    delivery,
    isOriginal,
    // 'onChange' не повинен бути в залежностях, щоб уникнути циклів
  ]);

  const resetAll = () => {
    setQ("");
    setCategory(null);
    setCity("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setDelivery(false);
    setIsOriginal(false);
  };

  const baseInput =
    "w-full border border-neutral-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all";
  const baseSelect = `${baseInput} pr-9`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5 shadow-sm backdrop-blur-sm ${className}`}
    >
      {/* 🔍 Пошук + Скидання */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Пошук: iPhone, ноутбук, кросівки…"
            className={`${baseInput} pl-10`}
          />
        </div>

        <button
          onClick={resetAll}
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 bg-white hover:bg-neutral-100 transition"
        >
          <X size={16} /> Скинути
        </button>
      </div>

      {/* 🧩 Основні фільтри */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        {/* Категорія */}
        <div>
          <CategorySelector
            mode="search" 
            value={category}
            onChange={(cat) => setCategory(cat)} // 👈 Це запустить 'useEffect' вище
          />
          {category && (
            <p className="text-sm text-neutral-500 mt-1 ml-1">
              Обрано: <span className="font-medium">{category.name}</span>
            </p>
          )}
        </div>

        {/* Місто */}
        <div className="relative">
          <MapPin className="absolute left-3 top-3 text-neutral-400" size={16} />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)} // 👈 Це запустить 'useEffect' вище
            placeholder="Місто / регіон"
          	className={`${baseInput} pl-9`}
          />
        </div>

        {/* Ціна від / до */}
        <input
          type="number"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="Ціна від"
          className={baseInput}
        />
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="Ціна до"
          className={baseInput}
        />
      </div>

      {/* ⚙️ Додаткові фільтри */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
        {/* Стан товару */}
        <div className="relative">
          <div className="absolute right-3 top-3 pointer-events-none">
            <ChevronDown size={16} />
          </div>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)} // 👈 Це запустить 'useEffect'
            className={baseSelect}
          >
            <option value="">Стан товару</option>
            <option value="new">Новий</option>
            <option value="used_like_new">Б/в — як новий</option>
            <option value="used_minor">Б/в — дрібні нюанси</option>
            <option value="used_with_issues">Б/в — з нюансами</option>
          </select>
        </div>

        {/* Доставка */}
        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2 cursor-pointer hover:bg-neutral-100 transition">
          <Truck size={16} className="text-neutral-500" />
          <input
            type="checkbox"
            checked={delivery}
            onChange={() => setDelivery((v) => !v)} // 👈 Це запустить 'useEffect'
            className="accent-indigo-600"
          />
          <span className="text-sm">Тільки з доставкою</span>
        </label>

        {/* Оригінальність */}
        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2 cursor-pointer hover:bg-neutral-100 transition">
          <PackageCheck size={16} className="text-neutral-500" />
          <input
            type="checkbox"
            checked={isOriginal}
            onChange={() => setIsOriginal((v) => !v)} // 👈 Це запустить 'useEffect'
            className="accent-indigo-600"
          />
          <span className="text-sm">Лише оригінал</span>
        </label>

        {/* 💡 4. СОРТУВАННЯ - видалено звідси.
            Воно належить SearchPage, а не FiltersPanel
        */}
      </div>

      {/* 💡 5. Цей блок теж видалено. 
           SearchPage тепер сам вирішує, коли показувати "Завантаження".
           Це запобігає нескінченному циклу.
      */}
    </motion.div>
  );
}