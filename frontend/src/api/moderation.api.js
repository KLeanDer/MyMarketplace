// Припускаємо, що у вас є 'apiFetch' для запитів з авторизацією
import { apiFetch } from './api'; 

export const moderationAPI = {
  /**
   * 1. (ВИПРАВЛЕНО) Отримати чергу модерації
   * GET /api/moderation/listings/queue
   */
  getQueue: () => {
    // Ми більше не передаємо фільтри, просто викликаємо правильний ендпоінт
    return apiFetch('/moderation/listings/queue'); // 👈 Виправлений URL
  },

  /**
   * 2. (ДОДАНО) Схвалити оголошення
   * PATCH /api/moderation/listings/:id/approve
   */
  approve: (listingId) => {
    return apiFetch(`/moderation/listings/${listingId}/approve`, {
      method: 'PATCH',
    });
  },

  /**
   * 3. (ДОДАНО) Відхилити оголошення
   * PATCH /api/moderation/listings/:id/deny
   */
  deny: (listingId, reason) => {
    return apiFetch(`/moderation/listings/${listingId}/deny`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason }), // Надсилаємо причину в тілі запиту
    });
  },
};