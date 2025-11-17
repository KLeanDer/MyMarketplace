import { useEffect, useState, useCallback } from "react";
import {
  Loader2,
  ClipboardList,
  CircleCheck,
  CircleX,
  AlertTriangle, // Збережемо для індикації ризику
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  UserCircle2,
  BadgeCent, // Для ціни
} from "lucide-react";
// Припускаємо, що ваш 'moderationAPI' оновлено для роботи з новими ендпоінтами:
// moderationAPI.getQueue() -> GET /api/moderation/listings/queue
// moderationAPI.approve(id) -> PATCH /api/moderation/listings/:id/approve
// moderationAPI.deny(id, reason) -> PATCH /api/moderation/listings/:id/deny
import { moderationAPI } from "@/api/moderation.api"; 

// Хелпери
const cls = (...xs) => xs.filter(Boolean).join(" ");
const fmtMoney = (n) => new Intl.NumberFormat("uk-UA").format(n) + " ₴";
const fmtDate = (ts) =>
  new Date(ts).toLocaleString("uk-UA", { hour12: false });

export default function ModerationPage() {
  // --- Стан ---
  const [queue, setQueue] = useState([]); // Черга оголошень
  const [selected, setSelected] = useState(null); // Вибране оголошення
  const [loading, setLoading] = useState(false); // Завантаження списку
  const [busy, setBusy] = useState(false); // Виконання дії (approve/deny)
  const [banner, setBanner] = useState(null); // Сповіщення

  // --- Завантаження черги ---
  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Викликаємо новий API без фільтрів
      const res = await moderationAPI.getQueue();
      setQueue(res || []);
      // 2. Якщо щось завантажилось, вибираємо перший елемент
      if (res?.length) {
        setSelected(res[0]);
      } else {
        setSelected(null);
      }
    } catch (e) {
      console.error("Помилка завантаження черги:", e);
      setBanner({
        type: "error",
        text: "Не вдалося завантажити чергу модерації",
      });
    } finally {
      setLoading(false);
    }
  }, []); // Залежностей більше немає

  // Перше завантаження
  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  // --- Виконання дій (Схвалити / Відхилити) ---
  const doAction = async (type, payload = {}) => {
    if (!selected) return;
    setBusy(true);
    let bannerText = "";

    try {
      switch (type) {
        case "approve":
          await moderationAPI.approve(selected.id);
          bannerText = "✅ Оголошення схвалено та опубліковано";
          break;
        case "deny":
          await moderationAPI.deny(selected.id, payload.reason);
          bannerText = "❌ Оголошення відхилено";
          break;
        default:
          throw new Error("Невідома дія");
      }
      setBanner({ type: "success", text: bannerText });
      // 3. Перезавантажуємо чергу (схвалений/відхилений елемент зникне)
      await loadQueue();
    } catch (e) {
      console.error("Помилка дії:", e);
      setBanner({ type: "error", text: "⚠️ Помилка під час виконання дії" });
    } finally {
      setBusy(false);
      setTimeout(() => setBanner(null), 3000);
    }
  };

  // --- Рендер ---
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <ClipboardList className="w-5 h-5" />
          <h1 className="text-lg font-semibold">Модерація оголошень</h1>
          <span className="ml-auto text-sm text-slate-500">
            Панель модератора
          </span>
        </div>
      </header>

      {banner && (
        <div
          className={cls(
            "text-sm py-2 text-center",
            banner.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          )}
        >
          {banner.text}
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-3 grid grid-cols-12 gap-4">
        {/* === Черга === */}
        <section className="col-span-12 md:col-span-4 border rounded-xl overflow-hidden flex flex-col bg-white shadow-sm">
          <div className="px-3 py-2 bg-slate-100 border-b flex items-center justify-between">
            <div className="font-medium">Черга ({queue.length})</div>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
            {queue.map((item) => (
              <button
                key={item.id}
                // 4. Просто вибираємо елемент. 'loadItem' не потрібен.
                onClick={() => setSelected(item)}
                className={cls(
                  "w-full text-left p-3 hover:bg-slate-50 transition-colors",
                  selected?.id === item.id ? "bg-sky-50" : ""
                )}
              >
                {/* 5. Прямий доступ до полів оголошення */}
                <div className="font-medium truncate">
                  {item.title || "Без назви"}
                </div>
                <div className="text-sm text-slate-600">
                  {item.category?.name || "Без категорії"}
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {fmtMoney(item.price)}
                </div>
              </button>
            ))}
            {!queue.length && !loading && (
              <div className="p-8 text-center text-slate-500">
                <CircleCheck className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                <span className="text-sm">Черга порожня.</span>
              </div>
            )}
          </div>
        </section>

        {/* === Деталі === */}
        <section className="col-span-12 md:col-span-8">
          {!selected ? (
            <div className="h-full grid place-items-center text-slate-500 border rounded-xl bg-white shadow-sm min-h-[400px]">
              Оберіть елемент зліва
            </div>
          ) : (
            <DetailPanel item={selected} busy={busy} onAction={doAction} />
          )}
        </section>
      </main>
    </div>
  );
}

// === Панель Деталей Оголошення ===
function DetailPanel({ item, busy, onAction }) {
  const [imgIndex, setImgIndex] = useState(0);
  const [blur, setBlur] = useState(true); // За замовчуванням ховаємо фото
  const [reason, setReason] = useState("");

  // Скидаємо стан при виборі нового елемента
  useEffect(() => {
    setImgIndex(0);
    setBlur(true);
    setReason("");
  }, [item.id]);

  const images = item.images || [];
  const currentImage = images[imgIndex];

  const next = () =>
    setImgIndex((i) => (i + 1) % (images.length || 1));
  const prev = () =>
    setImgIndex((i) => (i - 1 + (images.length || 1)) % (images.length || 1));

  return (
    <div className="space-y-4">
      {/* --- Блок фото --- */}
      {images.length > 0 && (
        <div className="relative border rounded-xl overflow-hidden bg-white shadow-sm">
          {/* Індикатор ризику (якщо є) */}
          {currentImage.riskLevel === "high" && (
            <div className="absolute top-3 left-3 z-10 bg-rose-500 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
              <AlertTriangle className="w-4 h-4" />
              Високий ризик
            </div>
          )}

          <button
            onClick={() => setBlur((b) => !b)}
            className="absolute top-3 right-3 z-10 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs shadow-md"
          >
            {blur ? (
              <Eye className="w-4 h-4 inline" />
            ) : (
              <EyeOff className="w-4 h-4 inline" />
            )}
            {blur ? " Показати" : " Сховати"}
          </button>

          <img
            src={currentImage.url}
            alt="Фото оголошення"
            className={cls(
              "w-full aspect-[16/10] object-cover rounded-xl bg-slate-100 transition-all",
              blur ? "blur-xl" : ""
            )}
          />

          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/70 border rounded-full p-1 shadow-md hover:bg-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/70 border rounded-full p-1 shadow-md hover:bg-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      )}

      {/* --- Інфо --- */}
      <div className="p-4 border rounded-xl bg-white shadow-sm">
        <h2 className="text-xl font-semibold">
          {item.title || "Без назви"}
        </h2>
        <div className="text-lg font-bold text-slate-800 mt-1">
          {fmtMoney(item.price)}
        </div>
        <div className="text-sm text-slate-600 mt-1">
          в {item.city || "Не вказано"} · Категорія: {item.category?.name || "Н/Д"}
        </div>
        <div className="text-sm text-slate-600">
          Стан: {item.condition}
        </div>
      </div>
      
      {/* --- Користувач --- */}
      <div className="p-4 border rounded-xl bg-white shadow-sm">
         <h3 className="font-medium mb-2">Інформація про продавця</h3>
         <div className="flex items-center gap-3">
            <UserCircle2 className="w-10 h-10 text-slate-400" />
            <div>
                <div className="text-sm font-semibold">{item.user.name}</div>
                <div className="text-xs text-slate-600">{item.user.email}</div>
                <div className="text-xs text-slate-600">{item.user.phone || "Телефон не вказано"}</div>
            </div>
         </div>
      </div>

      {/* --- Опис --- */}
      <div className="p-4 border rounded-xl bg-white shadow-sm">
        <h3 className="font-medium mb-2">Опис</h3>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {item.description || "Опис відсутній"}
        </p>
      </div>

      {/* --- Скарги (майбутнє) --- */}
      <div className="p-4 border rounded-xl bg-white shadow-sm">
        <h3 className="font-medium mb-2">Скарги користувачів</h3>
        <div className="text-sm text-slate-700">
          Всього скарг: {item.reports?.length || 0}
        </div>
        <button
          disabled
          className="mt-2 text-sm text-slate-400 cursor-not-allowed"
        >
          Перегляд скарг (в розробці)
        </button>
      </div>

      {/* --- Дії --- */}
      <div className="p-4 border rounded-xl bg-white shadow-sm">
        <h3 className="font-medium mb-2">Дії модератора</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={busy}
            onClick={() => onAction("approve")}
            className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-emerald-700 disabled:opacity-50"
          >
            <CircleCheck className="w-4 h-4" /> Схвалити
          </button>
          <button
            disabled={busy || !reason} // Блокуємо, якщо не вказано причину
            onClick={() => onAction("deny", { reason })}
            className="bg-rose-600 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-rose-700 disabled:opacity-50"
          >
            <CircleX className="w-4 h-4" /> Відхилити
          </button>
        </div>

        <div className="mt-3 space-y-2">
          <label className="text-xs text-slate-600 block">
            Причина (обов'язково для відхилення)
          </label>
          <textarea
            className="w-full border rounded-lg p-2 text-sm"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Вкажіть причину відхилення..."
          />
        </div>
      </div>
    </div>
  );
}