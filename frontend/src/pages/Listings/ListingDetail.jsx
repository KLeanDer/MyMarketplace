// src/pages/Listings/ListingDetail.jsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; 
import ListingLayout from "../../components/listings/detail/ListingLayout";
import ListingDetailView from "../../components/listings/detail/ListingDetailView";
import { ListingSeoTags } from "../../utils/seo.helpers.jsx"; 

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function ListingDetail() {
  // 1. Отримуємо ОБИДВА можливих параметри з роутера
  const { slugId, id } = useParams(); 
  const navigate = useNavigate();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null); 

  useEffect(() => {
    const isPrettyUrl = !!slugId; 
    const paramToFetch = slugId || id; 
    
    async function loadListing() {

      // 2. ❗️❗️❗️ ОСЬ ВАШ ЗАХИСТ ❗️❗️❗️
      // Цей блок 'if' зупинить виконання, якщо 'paramToFetch'
      // є 'undefined', і помилки 404 не буде.
      if (!paramToFetch) {
        console.warn("Немає ID або SlugId в URL, запит скасовано.");
        setLoading(false);
        setListing(null); // Переконуємось, що 'listing' пустий
        return; // 👈 ВАЖЛИВО: виходимо з функції
      }
      // ❗️❗️❗️ КІНЕЦЬ ЗАХИСТУ ❗️❗️❗️

      // 3. Вибираємо правильний API endpoint
      const endpoint = isPrettyUrl
        ? `/api/listings/view/${paramToFetch}` // Новий endpoint
        : `/api/listings/${paramToFetch}`;     // Старий endpoint

      try {
        // 4. Робимо запит
        const res = await fetch(`${API_BASE}${endpoint}`); // 👈 Це рядок 47
        
        if (!res.ok) {
          throw new Error(`Listing not found (Status: ${res.status})`); // 👈 Це рядок 50
        }
        
        const data = await res.json();
        setListing(data);

        // 5. SEO-редирект (якщо slug в URL неправильний)
        if (isPrettyUrl && data.slug && data.publicId) {
          const currentSlug = slugId.substring(0, slugId.lastIndexOf('-'));
          if (currentSlug !== data.slug) {
            const expectedPath = `/listings/view/${data.slug}-${data.publicId}`;
            console.log(`Редирект на правильний SEO URL: ${expectedPath}`);
            navigate(expectedPath, { replace: true });
            return; 
          }
        }
        
        // 6. Оновлюємо localStorage
        if (data.publicId) {
            let recent = JSON.parse(localStorage.getItem("recentListings") || "[]");
            recent = [data.publicId, ...recent.filter((x) => x !== data.publicId)].slice(0, 15);
            localStorage.setItem("recentListings", JSON.stringify(recent));
        }

      } catch (e) {
        console.error("❌ Failed to load listing:", e); // 👈 Це рядок 77
        setListing(null); 
      } finally {
        setLoading(false);
      }
    }

    loadListing(); // 👈 Це рядок 84
  }, [slugId, id, navigate]); 

  
  if (loading) return <ListingLayout>⏳ Завантаження...</ListingLayout>;
  if (!listing) return <ListingLayout>❌ Оголошення не знайдено</ListingLayout>;

  return (
    <>
      <ListingSeoTags listing={listing} />
      
      <ListingLayout>
        <ListingDetailView listing={listing} user={user} setListing={setListing} />
      </ListingLayout>
    </>
  );
}