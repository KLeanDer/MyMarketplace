const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

/**
 * Створює заголовки авторизації,
 * зчитуючи токен з localStorage.
 */
function authHeaders() {
  const token = localStorage.getItem("token");
  return token
    ? {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }
    : { "Content-Type": "application/json" };
}

// Отримати всі оголошення
export async function getAllListings() {
  const res = await fetch(`${API_BASE}/api/listings`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to fetch listings");
  return res.json();
}

// Отримати одне оголошення за ID
export async function getListingById(id) {
  const res = await fetch(`${API_BASE}/api/listings/${id}`, {
    headers: authHeaders(), // Надсилаємо токен для JwtOptionalGuard
  });
  if (!res.ok) throw new Error("Failed to fetch listing");
  return res.json();
}

// Створити оголошення
export async function createListing(data) {
  const res = await fetch(`${API_BASE}/api/listings`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create listing");
  return res.json();
}

// Оновити оголошення
export async function updateListing(id, data) {
  const res = await fetch(`${API_BASE}/api/listings/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update listing");
  return res.json();
}

// Видалити оголошення
export async function deleteListing(id) {
  const res = await fetch(`${API_BASE}/api/listings/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete listing");
  return res.json();
}

/**
 * Отримує пропозиції категорій на основі заголовка оголошення.
 * (Для "розумного" пошуку при створенні)
 */
export async function suggestCategory(title) {
  const query = encodeURIComponent(title);
  const res = await fetch(
    `${API_BASE}/api/listings/suggest-category?title=${query}`,
    {
      headers: authHeaders(), 
    }
  );
  if (!res.ok) throw new Error("Failed to suggest categories");
  return res.json();
}

// 💡 === НОВА ФУНКЦІЯ (ДЛЯ НЕКІНЧЕННОЇ ПРОКРУТКИ) === 💡

/**
 * Отримує оголошення для сторінки "Рекомендації" (Explore)
 * (Викликає GET /api/listings/explore)
 * @param {object} params - { page, limit }
 */
export async function getExploreListings({ page = 1, limit = 20 }) {
  const res = await fetch(
    `${API_BASE}/api/listings/explore?page=${page}&limit=${limit}`,
    {
      headers: authHeaders(), 
    }
  );
  if (!res.ok) throw new Error("Failed to fetch explore listings");
  return res.json();
}

// 💡 (Примітка: Вам також знадобиться функція для сторінки Пошуку)
/**
 * Отримує результати пошуку з пагінацією
 * (Викликає GET /api/listings/search)
 */
export async function searchListings(params) {
  // 'params' - це об'єкт { q: 'iphone', page: 1, sort: 'price_asc', ... }
  const query = new URLSearchParams(params).toString();
  
  const res = await fetch(
    `${API_BASE}/api/listings/search?${query}`,
    {
      headers: authHeaders(),
    }
  );
  if (!res.ok) throw new Error("Failed to fetch search results");
  return res.json(); // Повертає { hits: [], page: 1, totalPages: ... }
}