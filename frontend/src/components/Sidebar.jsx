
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
  FiChevronLeft,
  FiChevronRight,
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
  onToggleCollapse,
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
        className={`fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col border-r border-app-border bg-app-card shadow-xl transition-[width,transform] duration-300 ease-in-out
          md:sticky md:top-0 md:z-30 md:translate-x-0 md:shadow-none
          ${isCollapsed ? "md:w-[76px]" : "md:w-[260px]"}
          ${isMobileOpen ? "translate-x-0 w-[280px]" : "-translate-x-full w-[280px] md:translate-x-0"}
        `}
      >
        {/* HEADER LOGO */}
        <div className="relative flex h-[84px] shrink-0 items-center justify-center bg-primary">
          <div
            className={`overflow-hidden text-center text-white transition-all duration-300 ${
              isCollapsed ? "md:scale-90" : ""
            }`}
          >
            <h1 className="font-serif text-3xl font-bold leading-none tracking-tight">
              {isCollapsed ? (
                <span className="hidden md:inline">K</span>
              ) : (
                "KanE"
              )}
              <span className="md:hidden">KanE</span>
            </h1>

            {!isCollapsed && (
              <span className="mt-1 block text-[11px] tracking-[2px]">
                DIMSUM
              </span>
            )}
          </div>

          {/* DESKTOP TOGGLE */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            title={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="absolute -right-[13px] top-[20px] z-[70] hidden h-[44px] w-[26px] items-center justify-center rounded-r-sm bg-[#850000] text-white shadow-md transition-colors duration-200 hover:bg-[#680000] active:scale-95 md:flex"
            style={{
              clipPath: "polygon(0 0, 100% 50%, 0 100%)",
            }}
          >
            {isCollapsed ? (
              <FiChevronRight size={17} />
            ) : (
              <FiChevronLeft size={17} />
            )}
          </button>

          {/* MOBILE CLOSE */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white transition hover:bg-white/15 active:scale-95 md:hidden"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav
          className={`flex-1 space-y-6 overflow-x-hidden overflow-y-auto py-6 ${
            isCollapsed ? "md:px-2 px-4" : "px-4"
          }`}
        >
          {menuGroups.map((group) => (
            <div key={group.title}>
              {/* GROUP TITLE */}
              <h2
                className={`mb-3 whitespace-nowrap px-2 text-[11px] font-bold tracking-[1.2px] text-gray-400 ${
                  isCollapsed ? "md:hidden" : ""
                }`}
              >
                {group.title}
              </h2>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.label;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavigate(item.label)}
                      title={isCollapsed ? item.label : undefined}
                      className={`group relative flex w-full items-center rounded-xl py-3 text-left text-sm transition-all duration-200 ease-out active:scale-[0.98]
                        ${
                          isCollapsed
                            ? "md:justify-center md:px-0 gap-3.5 px-3.5"
                            : "gap-3.5 px-3.5"
                        }
                        ${
                          isActive
                            ? "bg-primary font-semibold text-white shadow-md shadow-red-900/20"
                            : "font-medium text-default hover:bg-primary-light hover:text-primary"
                        }`}
                    >
                      <Icon
                        className={`h-[19px] w-[19px] shrink-0 transition-transform duration-200 ${
                          isActive
                            ? "text-white"
                            : "text-gray-500 group-hover:scale-110 group-hover:text-primary"
                        }`}
                      />

                      <span
                        className={`whitespace-nowrap leading-snug ${
                          isCollapsed ? "md:hidden" : ""
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* FOOTER */}
        <div className="shrink-0 border-t border-app-border p-4">
          <button
            type="button"
            onClick={() => handleNavigate("Logout")}
            disabled={logoutLoading}
            title={isCollapsed ? "Keluar" : undefined}
            className={`group flex w-full items-center rounded-xl py-3 text-sm font-semibold text-primary transition-all duration-200 hover:bg-primary-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
              isCollapsed
                ? "md:justify-center md:px-0 gap-3.5 px-3.5"
                : "gap-3.5 px-3.5"
            }`}
          >
            {logoutLoading ? (
              <FiLoader className="h-5 w-5 shrink-0 animate-spin" />
            ) : (
              <FiLogOut className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            )}

            <span className={isCollapsed ? "md:hidden" : ""}>
              {logoutLoading ? "Memproses..." : "Keluar"}
            </span>
          </button>

          <p
            className={`mt-3 whitespace-nowrap text-center text-[10px] text-default ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            Kane Dimsum Management System
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
