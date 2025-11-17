import { useState, useEffect } from "react";
import { Loader2, Tag } from "lucide-react";
import { suggestCategory } from "../../api/listings.js";
// 💡 1. Імпортуємо motion та AnimatePresence для плавної анімації
import { motion, AnimatePresence } from "framer-motion";

// 💡 2. Створюємо список "сміттєвих" слів, які треба ігнорувати
const IGNORE_WORDS = [
  'новий', 'новый', 'new', 
  'б/у', 'бу', 'бв', 'used',
  'продам', 'куплю', 'продам', 'куплю', 'sell', 'buy', 'обмін', 'обмен',
  'гарний', 'хороший', 'good', 'отличный', 'чудовий', 'прекрасный',
  'стан', 'состояние', 'стані', 'в', 'на', 'і', 'та', 'и', 'с', 'a', 'the', 'for','топ',
  'терміново', 'срочно', 'оригінал', 'оригинал',
];

/**
 * 💡 3. Створюємо функцію, яка "чистить" заголовок
 * "Новий Iphone 15 pro max" -> "Iphone 15 pro max"
 */
function cleanTitle(title) {
  if (!title) return "";
  const words = title.toLowerCase().split(' ');
  const valuableWords = words.filter(word => {
    // Не ігноруємо, якщо слово - це цифра (напр. "15")
    if (!isNaN(word)) return true;
    // Ігноруємо, якщо слово у списку IGNORE_WORDS
    return !IGNORE_WORDS.includes(word);
  });
  return valuableWords.join(' ');
}

// ... (useDebounce залишається без змін) ...
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

export default function CategorySuggester({ title, onCategorySelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false); 

  // 💡 4. Очищуємо заголовок ПЕРЕД тим, як передати його в useDebounce
  const cleanedTitle = cleanTitle(title);
  const debouncedTitle = useDebounce(cleanedTitle, 400); 

  useEffect(() => {
    const fetchSuggestions = async () => {
      
      // ⭐️⭐️⭐️ ОСЬ ВАША ЗМІНА ⭐️⭐️⭐️
      // Тепер пошук спрацює, лише якщо "відкладений" запит 
      // має 10 або більше символів
      if (debouncedTitle.trim().length < 10) {
      // ⭐️⭐️⭐️ КІНЕЦЬ ЗМІНИ ⭐️⭐️⭐️

        setSuggestions([]);
        setLoading(false);
        setHasSearched(false); 
        return;
      }
      setLoading(true);
      setHasSearched(true);
      setSuggestions([]); 
      try {
        // 💡 5. Надсилаємо на бекенд вже "чистий" запит
        const results = await suggestCategory(debouncedTitle);
        setSuggestions(results || []);
      } catch (error) {
        console.error("Помилка завантаження пропозицій:", error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedTitle]); 

  // 💡 6. Огортаємо все в AnimatePresence для плавної анімації
  return (
    <AnimatePresence>
      {/* Показуємо, ЯКЩО (йде завантаження) АБО (пошук відбувся) */}
      {hasSearched && (
        <motion.div
          key="category-suggester"
          initial={{ opacity: 0, height: 0, y: -10 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="mt-4 overflow-hidden" 
        >
          <div className="p-3 border rounded-lg bg-slate-50 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Tag className="w-4 h-4" />
              )}
              <span>Схожі категорії</span>
            </div>

            {loading && (
              <div className="text-sm text-slate-500 mt-2">Шукаємо...</div>
            )}

            {!loading && suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {suggestions.map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => onCategorySelect(cat)}
                    className="px-3 py-1 bg-sky-100 text-sky-800 rounded-full text-sm font-medium hover:bg-sky-200 transition-colors"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
            
            {!loading && suggestions.length === 0 && (
              <div className="text-sm text-slate-500 mt-2">
                Збігів не знайдено. Оберіть категорію вручну.
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}