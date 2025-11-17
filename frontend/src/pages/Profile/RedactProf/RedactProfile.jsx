import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// 💡 1. Імпортуємо наш новий API та компонент
import { updateProfile } from "@/api/user.api.js"; // (або '../../../api/user.api.js')
import AvatarUploader from "@components/common/AvatarUploader"; // (або '../../../components/common/AvatarUploader')

export default function RedactProfile() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    about: "",
    avatarUrl: "", // 👈 Це поле тепер буде оновлюватися автоматично
    telegram: "",
    instagram: "",
    website: "",
  });
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const navigate = useNavigate();

  // Завантажуємо юзера з localStorage (без змін)
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) {
      navigate("/login");
      return;
    }
    const parsed = JSON.parse(u);
    setForm({
      name: parsed.name || "",
      phone: parsed.phone || "",
      about: parsed.about || "",
      avatarUrl: parsed.avatarUrl || "",
      telegram: parsed.telegram || "",
      instagram: parsed.instagram || "",
      website: parsed.website || "",
    });
    setLoading(false);
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 💡 2. Новий обробник для AvatarUploader
  const handleAvatarUploaded = (newUrl) => {
    console.log("Новий URL аватара:", newUrl);
    setForm({ ...form, avatarUrl: newUrl });
    setUploadError(null); // Скидаємо помилку, якщо вона була
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      // 💡 3. Використовуємо наш новий API-метод
      const updatedUser = await updateProfile(form);

      // 💡 4. Оновлюємо localStorage
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      // 💡 5. ПОВІДОМЛЯЄМО 'AccountLayout', ЩО ПОТРІБНО ОНОВИТИ АВАТАР
      window.dispatchEvent(new Event("profileUpdated"));
      
      alert("✅ Профіль оновлено!");
      navigate("/profile/buyer"); // (або '/profile' чи куди вам потрібно)
    } catch (err) {
      console.error("❌ Failed to update profile:", err);
      alert(err.message || "Помилка при збереженні");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        ⏳ Завантаження...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">
        ✏️ Редагування профілю
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-8 space-y-6"
      >
        {/* 💡 6. ЗАМІНЕНО БЛОК АВАТАРА */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
              Аватар
            </label>
          <AvatarUploader 
            currentAvatar={form.avatarUrl}
            onUploadFinished={handleAvatarUploaded}
            onError={setUploadError}
          />
          {uploadError && (
            <p className="text-rose-500 text-sm mt-2">{uploadError}</p>
          )}
        </div>

        {/* Имя (без змін) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ім’я
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Телефон (без змін) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Телефон
          </label>
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+380..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Про себе (без змін) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Про себе
          </label>
          <textarea
            name="about"
            value={form.about}
            onChange={handleChange}
            rows={4}
            placeholder="Кілька слів про вас..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Соцсети (без змін) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* ... (ваш код для Telegram, Instagram, Website) ... */}
        </div>

        {/* Кнопки */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-gray-200 rounded-md text-sm hover:bg-gray-300"
          >
            ❌ Скасувати
          </button>
          <button
            type="submit"
            disabled={saveLoading}
            className="px-5 py-2 bg-blue-600 text-white rounded-md text-sm font-semibold hover:bg-blue-500 shadow disabled:opacity-50"
          >
            {saveLoading ? "Збереження..." : "💾 Зберегти зміни"}
          </button>
        </div>
      </form>
    </div>
  );
}