// 💡 1. Імпортуємо 'memo' з React
import { useState, useEffect, useRef, memo } from "react"; 
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ArrowLeft } from "lucide-react";

// mode = "create" → потрібно обрати до кінця (листовий вузол)
// mode = "search" → можна обрати будь-який рівень
// 💡 2. Огортаємо компонент в 'memo'
export default memo(function CategorySelector({ value, onChange, mode = "create" }) {
  const [categories, setCategories] = useState([]);
  const [path, setPath] = useState([]);
  const [current, setCurrent] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    // Цей запит тепер спрацює, оскільки ми створили цей API
    axios.get("http://localhost:4000/api/categories").then((res) => {
      setCategories(res.data);
      setCurrent(res.data);
    });
  }, []); // Порожній масив — завантажуємо лише один раз

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const collectIds = (node) => {
    const ids = [node.id];
    if (node.children?.length) {
      node.children.forEach((child) => ids.push(...collectIds(child)));
    }
    return ids;
  };

  const handleSelect = (cat) => {
    if (!cat?.id) return;
    const allIds = collectIds(cat);
    onChange({ id: cat.id, name: cat.name, subIds: allIds });
    setOpen(false);
  };

  const handleExpandOrSelect = (cat) => {
    const hasChildren = cat.children?.length > 0;

    if (mode === "create") {
      // в режимі "create" — обов'язково обираємо кінцеву категорію
      if (hasChildren) {
        setPath((p) => [...p, cat]);
        setCurrent(cat.children);
      } else {
        handleSelect(cat);
      }
    } else if (mode === "search") {
      // в режимі "search" можна обрати будь-який рівень
      handleSelect(cat);
      // але якщо користувач хоче провалитися глибше — дозволяємо
      if (hasChildren) {
        setPath((p) => [...p, cat]);
        setCurrent(cat.children);
      }
    }
  };

  const handleBack = () => {
    const newPath = [...path];
    newPath.pop();
    if (newPath.length === 0) setCurrent(categories);
    else setCurrent(newPath[newPath.length - 1].children);
    setPath(newPath);
  };

  return (
    <div className="relative w-full" ref={ref}>
      {/* Кнопка відкриття */}
      <button
        onClick={() => setOpen(!open)}
        type="button"
        className="w-full border border-neutral-300 rounded-xl px-4 py-2.5 bg-white text-left hover:bg-neutral-50 transition-all flex justify-between items-center"
      >
        {value?.name || "Оберіть категорію"}
        <ChevronRight
          size={18}
          className={`text-neutral-400 transition-transform ${open ? "rotate-90" : ""}`}
        />
      </button>

      {/* Випадаюче меню */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-xl border border-neutral-200 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-100 bg-neutral-50">
              {path.length > 0 ? (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-1 text-sm text-neutral-700 hover:text-neutral-900 transition"
                >
                  <ArrowLeft size={16} />
                  Назад
                </button>
              ) : (
                <span className="font-medium text-neutral-700">Категорії</span>
              )}
              <span className="text-xs text-neutral-500">
                {mode === "create"
                  ? "Оберіть точну підкатегорію"
                  : "Можна обрати будь-яку категорію"}
              </span>
            </div>

            <motion.div
              key={path.map((p) => p.id).join("-")}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -30, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="p-2 max-h-[300px] overflow-y-auto"
            >
              <ul className="divide-y divide-neutral-100">
                {current.map((cat) => (
                  <li key={cat.id} className="flex items-center justify-between">
                    <button
                      onClick={() => handleExpandOrSelect(cat)}
                      className={`flex-1 text-left px-3 py-2 rounded-lg hover:bg-neutral-100 transition ${
                        value?.id === cat.id
                          ? "text-indigo-600 font-semibold"
                          : "text-neutral-800"
                      }`}
                    >
                      {cat.name}
                    </button>

                    {cat.children?.length > 0 && (
                      <button
                        onClick={() => handleExpandOrSelect(cat)}
                        className="px-3 py-2 text-neutral-400 hover:text-neutral-700 transition"
                      >
                        <ChevronRight size={16} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}); // 💡 3. Закриваємо 'memo'