import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// 💡 1. Додаємо імпорт HelmetProvider
import { HelmetProvider } from "react-helmet-async"; 
import App from "./App";
import "./index.css"; // Tailwind
import { AuthProvider } from "./context/AuthContext.jsx"; 

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* 💡 2. Обгортаємо ВСЕ застосування в HelmetProvider */}
    <HelmetProvider>
      <BrowserRouter>
        {/* 🔹 Оборачиваем всё приложение в AuthProvider */}
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);