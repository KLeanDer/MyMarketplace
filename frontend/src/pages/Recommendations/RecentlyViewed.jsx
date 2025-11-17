// RecentlyViewed.jsx
import { motion } from "framer-motion";
import { memo } from "react"; 
// ❗️ 1. Імпортуємо ПРАВИЛЬНУ картку (ту, що з <Link>)
import ListingCardVertical from "../../components/common/ListingCard/ListingCardVertical";
import NoImage from "../../components/common/NoImage";

export default memo(function RecentlyViewed({ listings = [] }) {
  // ❗️ 2. 'useNavigate' та 'handleClick' ВИДАЛЕНІ. Вони більше не потрібні.

  if (!listings.length) {
    return (
      <div className="flex justify-center py-10">
        <NoImage text="Поки що немає переглядів" type="listing" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
      {listings.map((item) => (
        <motion.div
          key={item.id} 
          // ... (анімації) ...
        >
          {/* ❗️ 3. Передаємо всі ID в ПРАВИЛЬНУ картку */}
          <ListingCardVertical
            // --- Ось ці поля ---
            id={item.id}
            slug={item.slug}
            publicId={item.publicId}
            // ------------------
            title={item.title}
            price={item.price}
            city={item.city}
            condition={item.condition}
            isOriginal={item.isOriginal}
            createdAt={item.createdAt}
            image={item.images?.[0]?.url}
            // ❗️ 4. 'onClick' ВИДАЛЕНО
          />
        </motion.div>
      ))}
    </div>
  );
});