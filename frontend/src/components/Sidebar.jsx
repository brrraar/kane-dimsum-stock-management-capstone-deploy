
import {
  FiGrid,
  FiBox,
  FiPackage,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiClipboard,
  FiClock,
  FiFileText,
  FiMessageCircle,
  FiTrendingUp,
  FiLogOut,
  FiX,
  FiLoader,
} from "react-icons/fi";

const menuGroups = [
  {
    title: "BERANDA",
    items: [{ label: "Dashboard", icon: FiGrid }],
  },
  {
    title: "MASTER DATA",
    items: [{ label: "Master Data Bahan Baku", icon: FiBox }],
  },
  {
    title: "TRANSAKSI",
    items: [
      { label: "Persediaan Bahan Baku", icon: FiPackage },
      { label: "Stok Masuk", icon: FiArrowDownCircle },
      { label: "Stok Keluar", icon: FiArrowUpCircle },
      { label: "Stok Opname", icon: FiClipboard },
    ],
  },
  {
    title: "INFORMASI",
    items: [
      { label: "Riwayat Stok", icon: FiClock },
      { label: "Laporan Stok", icon: FiFileText },
      { label: "Chatbot AI", icon: FiMessageCircle },
      { label: "Prediksi Penjualan", icon: FiTrendingUp },
    ],
  },
];

function Sidebar({
  activePage,
  onNavigate,
  isMobileOpen = false,
  onClose,
  logoutLoading = false,
  isCollapsed = false,
  onToggleSidebar,
}) {
  const handleNavigate = (page) => {
    if (page === "Logout" && logoutLoading) return;

    onNavigate(page);
    onClose?.();
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex shrink-0 flex-col
          border-r border-app-border
          bg-app-card shadow-xl
          transition-[width,transform] duration-300 ease-in-out

          w-[280px]
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}

          md:sticky md:top-0 md:h-screen
          md:translate-x-0 md:shadow-none
          ${isCollapsed ? "md:w-[76px]" : "md:w-[260px]"}
        `}
      >
        {/* HEADER LOGO */}
        <div
          className="
            relative flex h-[84px] shrink-0
            items-center justify-center
            bg-primary text-white
          "
        >
          <div className="text-center">
            <h1
              className={`
                font-serif font-bold leading-none tracking-tight
                transition-all duration-300
                ${isCollapsed ? "text-2xl" : "text-3xl"}
              `}
            >
              {isCollapsed ? "K" : "KanE"}
            </h1>

            {!isCollapsed && (
              <span className="mt-1 block text-[11px] tracking-[2px]">
                DIMSUM
              </span>
            )}
          </div>

          {/* CLOSE BUTTON MOBILE */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="
              absolute right-3 top-1/2
              -translate-y-1/2 rounded-lg
              p-2 text-white transition
              hover:bg-white/15 active:scale-95
              md:hidden
            "
          >
            <FiX size={22} />
          </button>

          {/* DESKTOP TOGGLE - TEPAT DI SAMPING LOGO */}
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            title={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="
              absolute right-0 top-0 z-[60]
              hidden h-[84px] w-[18px]
              translate-x-full
              items-center justify-center
              bg-[#850000] text-white
              transition-colors duration-200
              hover:bg-[#700000]
              md:flex
            "
            style={{
              clipPath: isCollapsed
                ? "polygon(0 0, 100% 50%, 0 100%)"
                : "polygon(100% 0, 0 50%, 100% 100%)",
            }}
          >
            <span className="text-base font-bold leading-none">
              {isCollapsed ? "›" : "‹"}
            </span>
          </button>
        </div>

        {/* NAVIGATION */}
        <nav
          className={`
            flex-1 overflow-y-auto overflow-x-hidden
            py-6
            ${isCollapsed ? "px-2" : "space-y-6 px-4"}
          `}
        >
          {menuGroups.map((group) => (
            <div key={group.title}>
              {/* GROUP TITLE */}
              {!isCollapsed && (
                <h2 className="mb-3 px-2 text-[11px] font-bold tracking-[1.2px] text-gray-400">
                  {group.title}
                </h2>
              )}

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.label;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      title={isCollapsed ? item.label : undefined}
                      onClick={() => handleNavigate(item.label)}
                      className={`
                        group relative flex w-full
                        items-center rounded-xl
                        py-3 text-left text-sm
                        transition-all duration-200
                        active:scale-[0.98]

                        ${isCollapsed ? "justify-center px-2" : "gap-3.5 px-3.5"}

                        ${
                          isActive
                            ? "bg-primary font-semibold text-white shadow-md shadow-red-900/20"
                            : "font-medium text-default hover:bg-primary-light hover:text-primary"
                        }
                      `}
                    >
                      <Icon
                        className={`
                          h-[19px] w-[19px] shrink-0
                          transition-transform duration-200
                          ${
                            isActive
                              ? "text-white"
                              : "text-gray-500 group-hover:scale-110 group-hover:text-primary"
                          }
                        `}
                      />

                      {!isCollapsed && (
                        <span className="leading-snug">
                          {item.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="shrink-0 border-t border-app-border p-3">
          {/* LOGOUT */}
          <button
            type="button"
            title={isCollapsed ? "Keluar" : undefined}
            onClick={() => handleNavigate("Logout")}
            disabled={logoutLoading}
            className={`
              group flex w-full items-center
              rounded-xl py-3 text-sm
              font-semibold text-primary
              transition-all duration-200
              hover:bg-primary-light
              disabled:cursor-not-allowed
              disabled:opacity-60

              ${isCollapsed ? "justify-center px-2" : "gap-3.5 px-3.5"}
            `}
          >
            {logoutLoading ? (
              <FiLoader className="h-5 w-5 shrink-0 animate-spin" />
            ) : (
              <FiLogOut className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
            )}

            {!isCollapsed && (
              <span>{logoutLoading ? "Memproses..." : "Keluar"}</span>
            )}
          </button>

          {!isCollapsed && (
            <p className="mt-3 text-center text-[10px] text-default">
              Kane Dimsum Management System
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
