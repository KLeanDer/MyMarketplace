import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/layout/Navbar";

// === Основні сторінки ===
import Home from "./pages/Home/Home";
import Recommendations from "./pages/Recommendations";
import SearchPage from "./pages/Search/SearchPage";

// === Оголошення ===
import CreateListing from "./pages/Listings/CreateListing/CreateListing";
import ListingDetail from "./pages/Listings/ListingDetail";
import EditListing from "./pages/Listings/EditListing";
import ListingOrder from "./pages/Listings/ListingOrder/ListingOrder";

// === Авторизація ===
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";

// === Профіль ===
import AccountLayout from "./pages/Profile/AccountLayout";
import AccountBuyer from "./pages/Profile/AccountBuyer";
import AccountSeller from "./pages/Profile/AccountSeller";
import ProfilePublic from "./pages/Profile/ProfilePublic";
import RedactProfile from "./pages/Profile/RedactProf/RedactProfile";
import Rating from "./pages/Profile/Rating/Rating";
import Money from "./pages/Profile/Money/Money";
import AccountOrderBy from "./pages/Profile/AccountOrder/AccountOrderBy";
import AccountOrderSel from "./pages/Profile/AccountOrder/AccountOrderSel";

// === Чат ===
import ChatLayout from "./pages/Chat/ChatLayout";
import ChatsPlaceholder from "./pages/Chat/ChatsPlaceholder";
import Chat from "./pages/Chat/Chat";
import ChatStart from "./pages/Chat/ChatStart";

// === Модерація ===
import ModerationPage from "./pages/Admin/Moderation";

// === Сокети ===
import { useNotificationsSocket } from "./sockets/notifications.hook";

export default function App() {
  const [notifications, setNotifications] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  useNotificationsSocket(user?.id, (notif) => {
    setNotifications((prev) => [notif, ...prev]);
  });

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar notifications={notifications} />

      <Routes>
        {/* === Головна === */}
        <Route path="/" element={<Home />} />

        {/* === Рекомендації === */}
        <Route path="/recommendations" element={<Recommendations />} />

        {/* === Пошук === */}
        <Route path="/search" element={<SearchPage />} />

        {/* === Оголошення (ВИПРАВЛЕНО) === */}
        <Route path="/listings/create" element={<CreateListing />} />
        
        {/* * ⭐️ 1. НОВИЙ "ГАРНИЙ" ШЛЯХ
          * Він приймає ОДИН параметр 'slugId' (напр., 'prodam-noutbuk-kF4_sB-1oP')
          * Це саме той URL, який генерує ListingCardVertical.
        */}
        <Route path="/listings/view/:slugId" element={<ListingDetail />} />
        
        {/* * ⭐️ 2. СТАРИЙ ШЛЯХ (Fallback)
          * Він приймає 'id' (старий uuid, для 62 існуючих оголошень)
          * ListingDetail.jsx вміє обробляти обидва ці шляхи.
        */}
        <Route path="/listings/:id" element={<ListingDetail />} />

        {/* ... (решта оголошень) ... */}
        <Route path="/listings/:id/edit" element={<EditListing />} />
        <Route path="/listings/:id/order" element={<ListingOrder />} />

        {/* === Авторизація === */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* === Профіль === */}
        <Route path="/profile/:id" element={<ProfilePublic />} />
        <Route path="/profile" element={<AccountLayout />}>
          <Route index element={<AccountBuyer />} />
          <Route path="buyer" element={<AccountBuyer />} />
          <Route path="seller" element={<AccountSeller />} />
          <Route path="orders/buyer" element={<AccountOrderBy />} />
          <Route path="orders/seller" element={<AccountOrderSel />} />
          <Route path="money" element={<Money />} />
          <Route path="rating" element={<Rating />} />
          <Route path="edit" element={<RedactProfile />} />
        </Route>

        {/* === Чат === */}
        <Route path="/chat" element={<ChatLayout />}>
          <Route index element={<ChatsPlaceholder />} />
          <Route path=":chatId" element={<Chat />} />
          <Route path="start" element={<ChatStart />} />
        </Route>

        {/* === Панель модерації === */}
        <Route path="/moderation" element={<ModerationPage />} />
      </Routes>

      {/* ... (ваш код сповіщень) ... */}
    </div>
  );
}