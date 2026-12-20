import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

function DashboardLayout({
  children,
  user,
  notifications = [],
  onLogout,
  logoutLoading = false,
  onMarkAsRead,
  onMarkAllAsRead,
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleNavigate = (page) => {
    if (page === "logout") {
      onLogout?.();
      return;
    }

    // Navigasi halaman dapat disesuaikan dengan sistem yang sudah digunakan.
    console.log("Navigasi ke:", page);
  };

  return (
    <div className="flex min-h-screen bg-app-bg font-sans">

      <Sidebar
        activePage="dashboard"
        onNavigate={handleNavigate}
        isMobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        logoutLoading={logoutLoading}
        isCollapsed={isCollapsed}
        onToggleCollapse={() =>
          setIsCollapsed((previous) => !previous)
        }
      />

      <div className="min-w-0 flex-1">
        <Header
          user={user}
          onMenuClick={() => setIsMobileOpen(true)}
          notifications={notifications}
          onMarkAsRead={onMarkAsRead}
          onMarkAllAsRead={onMarkAllAsRead}
        />

        <main className="p-4 md:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
