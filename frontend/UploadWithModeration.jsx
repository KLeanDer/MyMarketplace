// src/components/common/UploadWithModeration.jsx
import { useRef, useState } from "react";
import * as nsfwjs from "nsfwjs";
import * as tf from "@tensorflow/tfjs";

export default function UploadWithModeration({ onUpload }) {
  const modelRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // Загружаем модель один раз
  async function loadModel() {
    if (!modelRef.current) {
      await tf.ready();
      modelRef.current = await nsfwjs.load();
    }
  }

  // Проверяем изображение перед аплоадом
  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    await loadModel();

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);

    img.onload = async () => {
      const predictions = await modelRef.current.classify(img);
      const pornProb =
        predictions.find((p) =>
          p.className.toLowerCase().includes("porn")
        )?.prob || 0;

      let riskLevel = "low";

      if (pornProb >= 0.8) {
        alert("⚠️ Фото содержит непристойный контент. Загрузка запрещена.");
        setLoading(false);
        return;
      } else if (pornProb >= 0.5) {
        riskLevel = "pending";
      }

      // Собираем данные и отправляем дальше
      const formData = new FormData();
      formData.append("file", file);
      formData.append("riskLevel", riskLevel);

      await onUpload(formData);
      setLoading(false);
    };
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        disabled={loading}
      />
      {loading && <p>Проверка изображения...</p>}
    </div>
  );
}
