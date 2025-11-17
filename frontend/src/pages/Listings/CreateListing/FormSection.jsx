import {
  FileText,
  Tag,
  List,
  MapPin,
  BadgeCheck,
  PackageCheck,
  Image as ImageIcon,
  Truck,
  Banknote,
  Zap,
} from "lucide-react";
// ⭐️ 1. ІМПОРТУЄМО 'memo', 'useCallback', 'useMemo'
import { useEffect, memo, useCallback, useMemo } from "react";
import ImageUploader from "./ImageUploader";
import ContactFields from "./ContactFields";
import CategorySelector from "@components/common/CategorySelector";
import CategorySuggester from "@components/common/CategorySuggester";
import BrandSelector from "@components/common/BrandSelector";

// ⭐️ 2. НОВИЙ КОМПОНЕНТ-ХЕЛПЕР (ВИ НЕСЕНО ЗОВНІ І МЕМОЇЗОВАНО)
// Це дає величезний приріст, оскільки він не буде перестворюватися всередині .map()
const DynamicAttributeField = memo(function DynamicAttributeField({
  attr,
  value,
  onChange,
  baseInputClass,
}) {
  const { key, label, type, options } = attr;

  const fieldLabel = (
    <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
      {label}
    </label>
  );

  switch (type) {
    case "number":
      return (
        <div>
          {fieldLabel}
          <input
            type="number"
            value={value || ""}
            onChange={(e) =>
              onChange(key, e.target.value ? Number(e.target.value) : "")
            }
            placeholder={`Введіть ${label.toLowerCase()}`}
            className={baseInputClass}
          />
        </div>
      );

    case "select":
      return (
        <div>
          {fieldLabel}
          <select
            value={value || ""}
            onChange={(e) => onChange(key, e.target.value)}
            className={baseInputClass}
          >
            <option value="">-- Оберіть --</option>
            {options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );

    case "boolean":
      return (
        <div className="flex items-center pt-8">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => onChange(key, e.target.checked)}
              className="w-4 h-4 accent-[var(--stp-ring)]"
            />
            <span className="font-medium text-neutral-800">{label}</span>
          </label>
        </div>
      );

    default:
      return (
        <div>
          {fieldLabel}
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(key, e.target.value)}
            placeholder={`Введіть ${label.toLowerCase()}`}
            className={baseInputClass}
          />
        </div>
      );
  }
});

// ⭐️ 3. ОБЕРТАЄМО ГОЛОВНИЙ КОМПОНЕНТ
export default memo(function FormSection({
  form,
  setForm,
  handleChange,
  errors,
  dynamicAttributes,
  attributesData,
  setAttributesData,
}) {
  // 🌍 Автоматичне визначення міста по IP
  useEffect(() => {
    if (import.meta.env.MODE === 'development') {
      console.log("DEV-РЕЖИМ: Пропускаємо запит до ipapi.co");
      return;
    }
    // Використовуємо функціональне оновлення
    setForm((prev) => {
      if (prev.city) return prev; // Не перезаписуємо, якщо вже є
      
      fetch("https://ipapi.co/json/")
        .then((res) => res.json())
        .then((data) => {
          if (data?.city) setForm((p) => ({ ...p, city: data.city }));
        })
        .catch(() => {});
      
      return prev; // Завжди повертаємо стан
    });
  }, [setForm]); // 👈 Додаємо залежність

  // ⭐️ ВАШІ КЛАСИ ДИЗАЙНУ
  const baseInput =
    "w-full border border-neutral-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:focus:ring-[var(--stp-ring)] focus:border-transparent outline-none transition-all";
  const errorInput =
    "w-full border border-rose-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-rose-200 outline-none transition-all";

  // 🚚 Доставка за замовчуванням
  useEffect(() => {
    // Використовуємо функціональне оновлення
    setForm((prev) => {
      if (prev.deliveryAvailable !== undefined) return prev;
      return { ...prev, deliveryAvailable: true };
    });
  }, [setForm]); // 👈 Додаємо залежність

  // ⭐️ 4. "ЗАМОРОЖУЄМО" ВСІ ОБРОБНИКИ
  const handleSuggestionSelect = useCallback((category) => {
    setForm((prev) => ({
      ...prev,
      categoryId: category.id,
      category: category.name,
      categorySlug: category.slug,
      brandId: null,
    }));
  }, [setForm]);
  
  const handleCategoryManualChange = useCallback((cat) => {
    setForm((prev) => ({
      ...prev,
      categoryId: cat.id,
      category: cat.name,
      categorySlug: cat.slug,
      brandId: null,
    }));
  }, [setForm]);
  
  const handleBrandChange = useCallback((brandId) => {
    setForm(prev => ({ ...prev, brandId: brandId }));
  }, [setForm]);

  const handleAttributeChange = useCallback((key, value) => {
    setAttributesData((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, [setAttributesData]); // 👈 setAttributesData - стабільна функція

  // ⭐️ 5. "ЗАМОРОЖУЄМО" ОБ'ЄКТ ДЛЯ CategorySelector
  // Це зупинить ре-рендер, спричинений створенням { ... } в JSX
  const categorySelectorValue = useMemo(() => ({
    id: form.categoryId,
    name: form.category
  }), [form.categoryId, form.category]);

  // ⭐️ 6. "ЗАМОРОЖУЄМО" ОБРОБНИКИ ДЛЯ RADIO-BUTTONS
  // Вони створювалися наново при кожному рендері
  const setOriginalTrue = useCallback(() => setForm(prev => ({ ...prev, isOriginal: true })), [setForm]);
  const setOriginalFalse = useCallback(() => setForm(prev => ({ ...prev, isOriginal: false })), [setForm]);
  const toggleDelivery = useCallback(() => setForm(prev => ({ ...prev, deliveryAvailable: !prev.deliveryAvailable })), [setForm]);

  return (
    <div
      className="space-y-10"
      style={{
        "--stp-ring": "#6366f1",
      }}
    >
      {/* === Фото === */}
      <section className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-sm">
        <label className="block text-base font-semibold text-neutral-800 mb-3 flex items-center gap-2">
          <ImageIcon size={20} /> Фото товару
        </label>
        <ImageUploader form={form} setForm={setForm} />
      </section>

      {/* === Основна інформація === */}
      <section className="space-y-6">
         {/* Заголовок */}
        <div>
          <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
            <Tag size={18} /> Заголовок
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={80}
            placeholder="Наприклад: iPhone 12 у гарному стані"
            className={errors.title ? errorInput : baseInput}
          />
          <div className="flex justify-between text-[12px] text-neutral-500 mt-1">
            <span>Максимум 80 символів</span>
            <span>{form.title.length}/80</span>
          </div>
          {errors.title && (
            <p className="text-rose-500 text-sm mt-1">{errors.title}</p>
          )}
        </div>

        {/* "РОЗУМНІ" ПІДКАЗКИ КАТЕГОРІЙ */}
        <CategorySuggester
          title={form.title}
          onCategorySelect={handleSuggestionSelect}
        />

        {/* Ціна, Категорія, Місто */}
        <div className="grid sm:grid-cols-3 gap-6">
          {/* Ціна */}
          <div>
            <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
              <Banknote size={18} /> Ціна
            </label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="5000"
              className={errors.price ? errorInput : baseInput}
            />
            {errors.price && (
              <p className="text-rose-500 text-sm mt-1">{errors.price}</p>
            )}
          </div>

          {/* Категорія (Ручний вибір) */}
          <div>
            <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
              <List size={18} /> Категорія
            </label>
            <CategorySelector
              mode="create"
              value={categorySelectorValue} // 👈 Використовуємо useMemo
              onChange={handleCategoryManualChange} // 👈 Використовуємо useCallback
            />
            {errors.category && !form.categoryId && (
              <p className="text-rose-500 text-sm mt-1">{errors.category}</p>
            )}
          </div>

          {/* Місто */}
          <div>
            <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
              <MapPin size={18} /> Місто / Регіон
            </label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Наприклад: Київ"
              className={baseInput}
            />
          </div>
        </div>

        {/* БЛОК ДЛЯ МАРКИ */}
        <div className="mt-4">
          <BrandSelector
            categoryId={form.categoryId}
            value={form.brandId}
            onChange={handleBrandChange} // 👈 Використовуємо useCallback
          />
        </div>


        {/* Стан товару */}
        <div>
          <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
            <BadgeCheck size={18} /> Стан товару
          </label>
          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
            className={baseInput}
          >
            <option value="new">Новий</option>
            <option value="used_like_new">Б/у як новий</option>
            <option value="used_minor">Б/у з незначними нюансами</option>
            <option value="used_with_issues">Б/у з нюансами</option>
          </select>
        </div>

        {/* Оригінальність + Доставка */}
        <div className="grid sm:grid-cols-2 gap-6">
        {/* Оригінальність */}
          <div>
            <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
              <PackageCheck size={18} /> Оригінальність
            </label>
            <div className="flex gap-6 mt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="isOriginal"
                  value="true"
                  checked={form.isOriginal === true}
                  onChange={setOriginalTrue} // 👈 Використовуємо useCallback
                  className="accent-[var(--stp-ring)]"
                />
                <span className="text-sm text-neutral-800">Оригінал</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="isOriginal"
                  value="false"
                  checked={form.isOriginal === false}
                  onChange={setOriginalFalse} // 👈 Використовуємо useCallback
                  className="accent-[var(--stp-ring)]"
                />
                <span className="text-sm text-neutral-800">Репліка</span>
              </label>
            </div>
          </div>

          {/* Доставка */}
          <div>
            <label className="flex items-center gap-2 font-medium text-neutral-800 mb-2">
              <Truck size={18} /> Можливість доставки
            </label>
            <div className="flex items-center mt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.deliveryAvailable}
                  onChange={toggleDelivery} // 👈 Використовуємо useCallback
                  className="w-4 h-4 accent-[var(--stp-ring)]"
                />
                <span className="text-sm text-neutral-800">
                  Можлива доставка
                </span>
              </label>
            </div>
          </div>
      </div>
      </section>

      {/* === НОВА СЕКЦІЯ: Динамічні Характеристики === */}
      {dynamicAttributes && dynamicAttributes.length > 0 && (
        <section className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-sm">
          <label className="block text-base font-semibold text-neutral-800 mb-3 flex items-center gap-2">
            <Zap size={20} />
            Додаткові характеристики
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {dynamicAttributes.map((attr) => (
              <DynamicAttributeField // 👈 Використовуємо мемоїзований
                key={attr.key}
                attr={attr}
                value={attributesData[attr.key]}
                onChange={handleAttributeChange} // 👈 Використовуємо useCallback
                baseInputClass={baseInput}
              />
            ))}
          </div>
        </section>
      )}

      {/* === Опис === */}
      <section className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-sm">
        <label className="flex items-center gap-2 font-semibold text-neutral-800 mb-2">
          <FileText size={18} /> Опис
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Опишіть товар детально: стан, комплектація, деталі, гарантія тощо..."
          rows={6}
          maxLength={3000}
          className={errors.description ? errorInput : baseInput}
        />
        <div className="flex justify-between text-[12px] text-neutral-500 mt-1">
          <span>Максимум 3000 символів</span>
          <span>{form.description.length}/3000</span>
        </div>
        {errors.description && (
          <p className="text-rose-500 text-sm mt-1">{errors.description}</p>
        )}
      </section>

      {/* === Контактні дані === */}
      <section className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-sm">
        <ContactFields
          form={form}
          handleChange={handleChange}
          setForm={setForm}
        />
      </section>
    </div>
  );
});