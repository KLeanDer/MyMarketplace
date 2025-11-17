import { useState, useEffect, useRef, useCallback, memo } from "react"; 
// ❗️ 1. 'useNavigate' ВИДАЛЕНО. Він більше не потрібен.
import { motion } from "framer-motion";

// ... (імпорти карток та API) ...
import ListingCardVertical from "../../components/common/ListingCard/ListingCardVertical";
import ListingCardHorizontal from "../../components/common/ListingCard/ListingCardHorizontal";
import NoImage from "../../components/common/NoImage";
import { LayoutGrid, LayoutList, Loader2 } from "lucide-react";
import { getExploreListings } from "../../api/listings.js"; 

const MemoizedCardVertical = memo(ListingCardVertical);
const MemoizedCardHorizontal = memo(ListingCardHorizontal);

export default function Recommendations() {
  // ❗️ 2. 'navigate' ВИДАЛЕНО.
  const [layout, setLayout] = useState("vertical");
  
  const [listings, setListings] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true); 
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const observer = useRef();

  // ... (Ваш useCallback для lastListingRef - БЕЗ ЗМІН) ...
  const lastListingRef = useCallback(
    (node) => {
      if (loading || !hasMore) return; 
      if (observer.current) observer.current.disconnect(); 
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1); 
        }
      });
      if (node) observer.current.observe(node); 
    },
    [loading, hasMore] 
  );

  // ... (Ваш useEffect для завантаження - БЕЗ ЗМІН) ...
  useEffect(() => {
    if (!hasMore && !isInitialLoad) return; 
    if (loading) return; 
    setLoading(true); 
    getExploreListings({ page: page, limit: 20 }) 
      .then((data) => {
        setListings((prev) => {
            const newIds = new Set(prev.map(l => l.id));
            const uniqueNewListings = data.listings.filter(l => !newIds.has(l.id));
            if (page === 1) return data.listings; 
            return [...prev, ...uniqueNewListings];
        });
        setHasMore(data.hasMore);
      })
      .catch((err) => {
        console.error("Помилка завантаження рекомендацій:", err);
        setHasMore(false); 
      })
      .finally(() => {
        setLoading(false);
        setIsInitialLoad(false); 
      });
  }, [page]); 

  // ❗️ 3. 'handleOpen' ВИДАЛЕНО. Картка сама керує посиланням.

  if (!isInitialLoad && listings.length === 0) {
    // ... (NoImage return - БЕЗ ЗМІН) ...
  }

  return (
    <div className="space-y-6">
      {/* Перемикач формату (БЕЗ ЗМІН) */}
      <div className="flex justify-end pr-2">
        {/* ... (ваш код кнопок) ... */}
      </div>

      {/* Карточки */}
      <div
        className={
          layout === "vertical"
            ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5"
            : "flex flex-col gap-4"
        }
      >
        {listings.map((item, i) => {
          const isLastElement = listings.length === i + 1;
          
          return (
            <motion.div
              ref={isLastElement ? lastListingRef : null} 
              key={item.id} 
              // ... (motion props - БЕЗ ЗМІН) ...
            >
              {layout === "vertical" ? (
                // ❗️ 4. ПОЧАТОК ВИПРАВЛЕННЯ
                <MemoizedCardVertical
                  // --- Ось потрібні props ---
                  id={item.id}
                  slug={item.slug}
                  publicId={item.publicId}
                  // -----------------------
                  title={item.title}
                  price={item.price}
                  city={item.city}
                  condition={item.condition}
                  isOriginal={item.isOriginal}
                  createdAt={item.createdAt}
                  image={item.images?.[0]?.url}
                  // ❗️ 5. 'onClick' ВИДАЛЕНО
                />
              ) : (
                <MemoizedCardHorizontal
                  // --- Ось потрібні props ---
                  id={item.id}
                  slug={item.slug}
                  publicId={item.publicId}
                  // -----------------------
                  title={item.title}
                  price={item.price}
                  city={item.city}
                  condition={item.condition}
                  isOriginal={item.isOriginal}
                  createdAt={item.createdAt}
                  image={item.images?.[0]?.url}
                  // ❗️ 5. 'onClick' ВИДАЛЕНО
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Індикатор завантаження внизу */}
      {loading && (
        <div className="flex justify-center py-6">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      )}

      {/* Повідомлення про кінець списку */}
      {!hasMore && !loading && listings.length > 0 && (
        <div className="text-center py-6 text-neutral-500">
          Ви переглянули всі оголошення.
        </div>
      )}
    </div>
  );
}