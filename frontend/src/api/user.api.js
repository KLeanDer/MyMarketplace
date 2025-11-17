// frontend/src/api/user.api.js

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

/**
 * Створює заголовки авторизації (для JSON)
 */
function authJsonHeaders() {
  const token = localStorage.getItem("token");
  return token
    ? {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }
    : { "Content-Type": "application/json" };
}

/**
 * Створює заголовки авторизації (для ФАЙЛІВ / FormData)
 * ❗️ ВАЖЛИВО: Не вказуйте 'Content-Type', браузер зробить це сам
 */
function authFileHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}


/**
 * 💡 НОВА ФУНКЦІЯ: Завантажує ОДИН файл аватара
 * @param {FormData} formData - Об'єкт FormData з файлом
 * @returns {Promise<{url: string}>} - Повертає URL, наданий Cloudinary
 */
export async function uploadAvatar(formData) {
  const res = await fetch(`${API_BASE}/api/uploads/avatar`, { // 👈 (Цей ендпоінт ми створимо на бекенді)
    method: "POST",
    headers: authFileHeaders(), // 👈 Використовуємо заголовки для файлів
    body: formData,
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Помилка завантаження файлу" }));
    throw new Error(err.message);
  }
  return res.json(); // Очікуємо { url: "..." }
}

/**
 * Оновлює текстові дані профілю
 * (Це ваш існуючий fetch, але винесений в API)
 */
export async function updateProfile(data) {
  const res = await fetch(`${API_BASE}/api/users/me`, {
    method: "PUT",
    headers: authJsonHeaders(),
    body: JSON.stringify(data),
  });

  const responseData = await res.json();
  if (!res.ok) {
    throw new Error(responseData.message || "Помилка при збереженні");
  }
  return responseData; // Повертаємо оновленого юзера
}