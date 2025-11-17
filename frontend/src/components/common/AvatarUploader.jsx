import { useState, memo } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { uploadAvatar } from '@/api/user.api.js'; // 💡 (Або '../../api/user.api.js')

/**
 * 💡 Оптимізатор URL Cloudinary
 * w_150, h_150 - 150x150px
 * c_fill, g_face - Кропнути, фокусуючись на обличчі
 * r_max - Максимально круглі кути
 */
function getOptimizedAvatar(url) {
  if (!url || !url.includes('cloudinary.com')) {
    return url; // Повертаємо як є (напр. pravatar)
  }
  return url.replace('/image/upload/', '/image/upload/w_150,h_150,c_fill,g_face,r_max/');
}

function AvatarUploader({ currentAvatar, onUploadFinished, onError }) {
  const [loading, setLoading] = useState(false);
  const optimizedAvatar = getOptimizedAvatar(currentAvatar);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file); // 👈 'avatar' - ключ, який чекає бекенд
      
      const { url } = await uploadAvatar(formData);
      
      onUploadFinished(url); // ✅ Повідомляємо батька про новий URL
    } catch (err) {
      console.error("Avatar upload failed:", err);
      onError(err.message || "Не вдалося завантажити фото");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-24 h-24 flex-shrink-0 group">
      <img
        src={optimizedAvatar}
        alt="Avatar Preview"
        className="w-24 h-24 rounded-full border shadow object-cover"
      />
      {/* "Накладка" при наведенні */}
      <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
        <Camera size={24} className="text-white" />
      </div>
      
      {/* Завантажувач */}
      {loading && (
        <div className="absolute inset-0 rounded-full bg-white/70 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-blue-600" />
        </div>
      )}

      {/* Невидимий 'input' для вибору файлу */}
      <input
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        disabled={loading}
        className="absolute inset-0 opacity-0 cursor-pointer"
        title="Натисніть, щоб змінити аватар"
      />
    </div>
  );
}

// 💡 'memo' запобігає "блиманню" фото, якщо форма перемальовується
export default memo(AvatarUploader);