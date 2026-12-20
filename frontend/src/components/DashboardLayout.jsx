import { useCallback, useEffect, useState } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import Dashboard from "../pages/Dashboard";
import MasterData from "../pages/MasterData";
import Persediaan from "../pages/Persediaan";
import StokMasuk from "../pages/StokMasuk";
import StokKeluar from "../pages/StokKeluar";
import StokOpname from "../pages/StokOpname";
import RiwayatStok from "../pages/RiwayatStok";
import LaporanStok from "../pages/LaporanStok";
import ChatbotAI from "../pages/ChatbotAI";
import PrediksiPenjualan from "../pages/PrediksiPenjualan";

import api from "../services/api";

function DashboardLayout({
  user,
  onLogout,
  logoutLoading = false,
}) {
  // ==========================================
  // STATE
  // ==========================================

  const [activePage, setActivePage] = useState("Dashboard");

  const [isDeletedPage, setIsDeletedPage] = useState(false);

  // Sidebar mobile
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Sidebar desktop
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Logout modal
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState([]);

  // ==========================================
  // NOTIFICATION
  // ==========================================

  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications");

      const data = response.data;

      setNotifications(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [],
      );
    } catch (error) {
      console.error("Gagal mengambil notifikasi:", error);
    }
  }, []);

  // Load notifikasi pertama kali dan polling
  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadNotifications();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Tandai satu notifikasi sudah dibaca
  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, read: true }
            : notification,
        ),
      );
    } catch (error) {
      console.error("Gagal menandai notifikasi:", error);
    }
  };

  // Tandai semua notifikasi sudah dibaca
  const handleMarkAllAsRead = async () => {
    try {
      await api.post("/notifications/read-all");

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          read: true,
        })),
      );
    } catch (error) {
      console.error(
        "Gagal menandai semua notifikasi:",
        error,
      );
    }
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleNavigate = (page) => {
    if (page === "Logout") {
      setShowLogoutModal(true);
      return;
    }

    setActivePage(page);
    setIsDeletedPage(false);
    setIsMobileOpen(false);
  };

  // Navigasi berdasarkan notifikasi
  const handleNotificationClick = (notification) => {
    const type = notification.type;

    switch (type) {
      case "LOW_STOCK":
      case "OUT_OF_STOCK":
        setActivePage("Persediaan Bahan Baku");
        break;

      case "EXPIRING":
      case "EXPIRED":
        setActivePage("Persediaan Bahan Baku");
        break;

      default:
        break;
    }

    setIsDeletedPage(false);
    setIsMobileOpen(false);
  };

  // ==========================================
  // SIDEBAR COLLAPSE
  // ==========================================

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => !prev);
  };

  const handleOpenMobileSidebar = () => {
    setIsMobileOpen(true);
  };

  const handleCloseMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    onLogout?.();
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  // ==========================================
  // RENDER PAGE
  // ==========================================

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Master Data Bahan Baku":
        return (
          <MasterData
            onDeletedPageChange={setIsDeletedPage}
          />
        );

      case "Persediaan Bahan Baku":
        return <Persediaan />;

      case "Stok Masuk":
        return <StokMasuk />;

      case "Stok Keluar":
        return <StokKeluar />;

      case "Stok Opname":
        return <StokOpname />;

      case "Riwayat Stok":
        return <RiwayatStok />;

      case "Laporan Stok":
        return <LaporanStok />;

      case "Chatbot AI":
        return <ChatbotAI />;

      case "Prediksi Penjualan":
        return <PrediksiPenjualan />;

      default:
        return <Dashboard />;
    }
  };

  // ==========================================
  // MAIN LAYOUT
  // ==========================================

  return (
    <div className="flex min-h-screen bg-app-bg font-sans">

      {/* SIDEBAR */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isMobileOpen={isMobileOpen}
        onClose={handleCloseMobileSidebar}
        logoutLoading={logoutLoading}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* CONTENT */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* HEADER */}
        <Header
          user={user}
          notifications={notifications}
          onNotificationClick={handleNotificationClick}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
        />

        {/* MAIN CONTENT */}
        <main
          className={`min-w-0 flex-1 overflow-x-hidden bg-app-bg p-4 md:p-6 ${
            isDeletedPage ? "pb-6" : ""
          }`}
        >
          {renderPage()}
        </main>
      </div>

      {/* ======================================
          LOGOUT MODAL
      ====================================== */}

      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-[400px] rounded-2xl border border-app-border bg-app-card p-6 shadow-2xl">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <span className="text-2xl text-red-600">
                !
              </span>
            </div>

            <h2 className="text-lg font-bold text-heading">
              Konfirmasi Keluar
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-default">
              Apakah Anda yakin ingin keluar dari aplikasi
              Kane Dimsum Management System?
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={handleCancelLogout}
                disabled={logoutLoading}
                className="rounded-xl border border-app-border px-4 py-2.5 text-sm font-semibold text-default transition hover:bg-app-bg disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={logoutLoading}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {logoutLoading
                  ? "Memproses..."
                  : "Ya, Keluar"}
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;
