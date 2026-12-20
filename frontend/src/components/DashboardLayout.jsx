import { useCallback, useEffect, useState } from "react";

import api from "../services/api";

import Sidebar from "./Sidebar";
import Header from "./Header";
import ActionModal from "./modals/ActionsModal";

import Dashboard from "../pages/dashboard/Dashboard";
import MasterData from "../pages/master-data/MasterData";

import Persediaan from "../pages/transaksi/persediaan/Persediaan";
import StokMasuk from "../pages/transaksi/stok-masuk/StokMasuk";
import StokKeluar from "../pages/transaksi/stok-keluar/StokKeluar";
import StokOpname from "../pages/transaksi/stok-opname/StokOpname";

import RiwayatStok from "../pages/informasi/riwayat-stok/RiwayatStok";
import LaporanStok from "../pages/informasi/laporan-stok/LaporanStok";
import ChatbotAI from "../pages/informasi/chatbot/ChatbotAI";
import PrediksiPenjualan from "../pages/informasi/prediksi-penjualan/PrediksiPenjualan";

function DashboardLayout({
  user,
  onLogout,
  logoutLoading = false,
}) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [isDeletedPage, setIsDeletedPage] = useState(false);

  // State sidebar mobile
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // State sidebar desktop
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const [notifications, setNotifications] = useState([]);

  // Ambil notifikasi dari backend
  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications");

      setNotifications(response.data.data || []);
    } catch (error) {
      console.error(
        "Gagal mengambil notifikasi:",
        error.response?.data || error.message,
      );
    }
  }, []);

  // Memuat dan memperbarui notifikasi
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }

    loadNotifications();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadNotifications();
      }
    }, 10000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadNotifications();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [user, loadNotifications]);

  // Tandai satu notifikasi sudah dibaca
  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(
        `/notifications/${encodeURIComponent(notificationId)}/read`,
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notificationId
            ? { ...item, read: true }
            : item,
        ),
      );
    } catch (error) {
      console.error(
        "Gagal menandai notifikasi:",
        error.response?.data || error.message,
      );
    }
  };

  // Tandai semua notifikasi sudah dibaca
  const handleMarkAllAsRead = async () => {
    try {
      await api.post("/notifications/read-all");

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          read: true,
        })),
      );
    } catch (error) {
      console.error(
        "Gagal menandai semua notifikasi:",
        error.response?.data || error.message,
      );
    }
  };

  // Toggle sidebar desktop
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  // Buka sidebar mobile
  const handleMobileMenuClick = () => {
    setIsMobileOpen(true);
  };

  // Tutup sidebar mobile
  const handleMobileClose = () => {
    setIsMobileOpen(false);
  };

  // Navigasi halaman
  const handleNavigate = (page) => {
    if (page === "Logout") {
      setShowLogoutModal(true);
      return;
    }

    setActivePage(page);
    setIsDeletedPage(false);
    setIsMobileOpen(false);
  };

  // Navigasi dari notifikasi
  const handleNotificationClick = (notification) => {
    if (!notification) return;

    switch (notification.type) {
      case "LOW_STOCK":
      case "OUT_OF_STOCK":
      case "EXPIRING":
      case "EXPIRED":
        handleNavigate("Persediaan Bahan Baku");
        break;

      default:
        break;
    }
  };

  // Render halaman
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
        return (
          <div className="rounded-xl border border-app-border bg-app-card p-8 shadow-sm">
            <h1 className="text-xl font-bold text-heading">
              {activePage}
            </h1>

            <p className="mt-2 text-sm text-default">
              Halaman ini akan kita bangun pada tahap berikutnya.
            </p>
          </div>
        );
    }
  };

  // Konfirmasi logout
  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    onLogout?.();
  };

  // Tutup modal logout
  const handleCloseLogoutModal = () => {
    if (logoutLoading) return;

    setShowLogoutModal(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-app-bg font-sans">

      {/* SIDEBAR */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isMobileOpen={isMobileOpen}
        onClose={handleMobileClose}
        isCollapsed={isSidebarCollapsed}
        logoutLoading={logoutLoading}
      />

      {/* MAIN CONTENT */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* HEADER */}
        {!isDeletedPage && (
          <Header
            user={user}
            onMenuClick={handleMobileMenuClick}
            onSidebarToggle={handleSidebarToggle}
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onNotificationClick={handleNotificationClick}
          />
        )}

        {/* PAGE CONTENT */}
        <main className="min-w-0 flex-1 overflow-x-hidden bg-app-bg p-4 md:p-6">
          {renderPage()}
        </main>
      </div>

      {/* LOGOUT MODAL */}
      {showLogoutModal && (
        <ActionModal
          isOpen={true}
          type="confirm"
          title="Konfirmasi Keluar"
          message="Apakah kamu yakin ingin keluar dari aplikasi Kane Dimsum?"
          showCancel={true}
          confirmText="Ya, Keluar"
          cancelText="Batal"
          onCancel={handleCloseLogoutModal}
          onConfirm={handleConfirmLogout}
        />
      )}
    </div>
  );
}

export default DashboardLayout;
