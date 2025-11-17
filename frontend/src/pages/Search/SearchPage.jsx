import { useState, useEffect } from "react";
import axios from "axios";
import FiltersPanel from "@components/common/Filters/FiltersPanel.jsx";
import SearchBarMain from "@components/common/SearchBarMain.jsx";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

// === Компонент кнопок пагінації ===
function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  // Створюємо масив сторінок для відображення
  // (Тут може бути складніша логіка для "...")
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex justify-center items-center gap-2 mt-10">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 border rounded-lg bg-white disabled:opacity-50"
      >
        <ChevronLeft size={18} />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-4 py-1.5 border rounded-lg ${
            p === currentPage
              ? "bg-[#0056b3] text-white border-[#0056b3]"
              : "bg-white hover:bg-neutral-50"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 border rounded-lg bg-white disabled:opacity-50"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

// === Основний компонент сторінки пошуку ===
export default function SearchPage() {
  // 💡 1. 'results' тепер 'null' за замовчуванням. Це виправляє помилку.
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // 💡 2. Стан для ПАРАМЕТРІВ ПОШУКУ
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("new"); // 'new', 'price_asc', 'price_desc'
  const [filters, setFilters] = useState({}); // Стан для 'FiltersPanel'
  const [query, setQuery] = useState(""); // Стан для 'SearchBarMain'

  // 💡 3. ЄДИНА функція для запитів до API
  const fetchResults = async (pageToFetch, sortToUse) => {
    setLoading(true);
    // Використовуємо актуальні значення стану
    const currentSort = sortToUse || sort;
    const currentQuery = query || "";

    try {
      // Збираємо всі параметри разом
      const params = {
        ...filters,
        q: currentQuery,
        sort: currentSort === "new" ? "createdAt:desc" : currentSort, // Надсилаємо правильний ключ сортування
        page: pageToFetch,
      };

      // Видаляємо порожні значення (напр. 'q: ""')
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      console.log("🚀 Відправка запиту в API з параметрами:", params);
      
      const { data } = await axios.get(
        `${API_BASE}/api/listings/search`,
        { params }
      );
      
      setResults(data); // Зберігаємо об'єкт { hits: [...], totalPages: ... }
      setPage(pageToFetch); // Фіксуємо поточну сторінку
      setSort(currentSort); // Фіксуємо сортування

    } catch (err) {
      console.error("Search error:", err);
      setResults({ hits: [], page: 1, totalPages: 0, totalHits: 0 }); // Безпечне значення
    } finally {
      setLoading(false);
    }
  };

  // 💡 4. Обробники дій користувача
  
  // Натискання кнопки "Знайти"
  const handleSearchClick = () => {
    fetchResults(1, sort); // Завжди шукаємо з 1-ї сторінки
  };
  
  // Клік по кнопці пагінації
  const handlePageChange = (newPage) => {
    if (newPage === page) return;
    fetchResults(newPage, sort); // Шукаємо на новій сторінці
  };
  
  // Зміна сортування
  const handleSortChange = (e) => {
    const newSort = e.target.value;
    fetchResults(1, newSort); // Шукаємо з 1-ї сторінки
  };

  // Натискання Enter у SearchBar
  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearchClick();
  };

  // 💡 5. Перше завантаження (опціонально: завантажити щось при вході на сторінку)
  // useEffect(() => {
  //   fetchResults(1, 'new');
  // }, []); // Закоментовано, щоб пошук починався по кнопці

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* верхній пошук */}
      <div className="sticky top-0 z-20 bg-white/70 backdrop-blur-md border-b border-neutral-200 py-4 flex justify-center">
        <div onKeyDown={handleKeyDown}>
          <SearchBarMain
            compact
            initialValue={query} 
            onChange={setQuery} // 👈 Просто оновлює стан
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <FiltersPanel 
          onChange={setFilters} // 👈 Просто оновлює стан
        />

        {/* кнопка "Знайти" и сортування */}
        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={handleSearchClick}
            disabled={loading}
            className="bg-[#0056b3] hover:bg-[#004999] text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Знайти"}
          </button>

          <select
            value={sort} 
            onChange={handleSortChange} 
            disabled={loading}
            className="border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="new">Спочатку нові</option>
            <option value="price_asc">Ціна ↑</option>
            <option value="price_desc">Ціна ↓</option>
          </select>
        </div>

        {/* === Блок результатів (БЕЗПЕЧНИЙ) === */}
        {loading && (
          <div className="flex justify-center mt-10">
            <Loader2 className="w-10 h-10 animate-spin text-[#0056b3]" />
          </div>
        )}

        {/* 💡 6. Безпечна перевірка: !results - для першого завантаження
           'results.hits.length === 0' - для порожнього результату */}
        {!loading && (!results || results.hits.length === 0) && (
          <p className="mt-10 text-center text-gray-500">
            {results ? "Нічого не знайдено 😔" : "Натисніть 'Знайти', щоб почати пошук."}
          </p>
        )}

        {!loading && results && results.hits.length > 0 && (
          <>
            <p className="mt-6 text-sm text-gray-600">
              Знайдено {results.totalHits} оголошень (Сторінка {results.page} з {results.totalPages})
            </p>
            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 mt-4">
              {results.hits.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-neutral-200 p-4 shadow-sm hover:shadow-md transition-all"
                >
                  {/* (Тут має бути ваш компонент <ListingCard />) */}
                  <h2 className="font-semibold text-lg mb-1 line-clamp-2">{item.title}</h2>
                  <p className="text-sm text-gray-600 line-clamp-3">{item.description}</p>
                  <div className="mt-3 text-sm text-gray-500 flex justify-between items-center">
                    <span>{item.city}</span>
                    <span className="font-medium text-[#0056b3]">{item.price} ₴</span>
                  </div>
                </div>
              ))}
            </div>

            <Pagination 
              currentPage={results.page} 
              totalPages={results.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}