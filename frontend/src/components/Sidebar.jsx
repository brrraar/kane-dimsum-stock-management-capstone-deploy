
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
        className={`
          fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col
          border-r border-app-border bg-app-card shadow-xl
          transition-[width,transform] duration-300 ease-in-out

          md:sticky md:top-0 md:z-30 md:h-screen md:translate-x-0 md:shadow-none

          ${
            isCollapsed
              ? "md:w-[76px]"
              : "md:w-[260px]"
          }

          ${
            isMobileOpen
              ? "w-[280px] translate-x-0"
              : "-translate-x-full w-[280px] md:translate-x-0"
          }
        `}
      >
        {/* SIDEBAR HEADER */}
        <div className="relative flex h-[84px] shrink-0 items-center justify-center bg-primary">

          {/* LOGO */}
          <div
            className={`text-center text-white transition-all duration-300 ${
              isCollapsed ? "md:scale-90" : ""
            }`}
          >
            <h1 className="font-serif text-3xl font-bold leading-none tracking-tight">
              {isCollapsed ? (
                <>
                  <span className="hidden md:inline">K</span>
                  <span className="md:hidden">KanE</span>
                </>
              ) : (
                "KanE"
              )}
            </h1>

            {!isCollapsed && (
              <span className="mt-1 block text-[11px] tracking-[2px]">
                DIMSUM
              </span>
            )}
          </div>

          {/* DESKTOP TOGGLE - TEPAT DI GARIS HEADER SIDEBAR */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            title={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            className={`
              absolute right-0 top-0 z-[60]
              hidden h-[84px] w-[27px]
              items-center justify-center
              bg-[#850000] text-white
              shadow-md transition-colors duration-200
              hover:bg-[#680000] active:scale-95
              md:flex
              ${
                isCollapsed
                  ? "[clip-path:polygon(100%_0,0_50%,100%_100%)]"
                  : "[clip-path:polygon(0_0,100%_50%,0_100%)]"
              }
            `}
            style={{
              transform: "translateX(100%)",
            }}
          >
            {isCollapsed ? (
              <FiChevronRight size={17} />
            ) : (
              <FiChevronLeft size={17} />
            )}
          </button>

          {/* MOBILE CLOSE BUTTON */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white transition hover:bg-white/15 active:scale-95 md:hidden"
            aria-label="Tutup menu"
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
                      className={`
                        group relative flex w-full items-center
                        rounded-xl py-3 text-left text-sm
                        transition-all duration-200 ease-out
                        active:scale-[0.98]

                        ${
                          isCollapsed
                            ? "md:justify-center md:px-0 gap-3.5 px-3.5"
                            : "gap-3.5 px-3.5"
                        }

                        ${
                          isActive
                            ? "bg-primary font-semibold text-white shadow-md shadow-red-900/20"
                            : "font-medium text-default hover:scale-[1.03] hover:bg-primary-light hover:text-primary"
                        }
                      `}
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

        {/* SIDEBAR FOOTER */}
        <div className="shrink-0 border-t border-app-border p-4">
          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={() => handleNavigate("Logout")}
            disabled={logoutLoading}
            title={isCollapsed ? "Keluar" : undefined}
            className={`
              group flex w-full items-center rounded-xl
              py-3 text-sm font-semibold text-primary
              transition-all duration-200 ease-out
              hover:scale-[1.03] hover:bg-primary-light
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60

              ${
                isCollapsed
                  ? "md:justify-center md:px-0 gap-3.5 px-3.5"
                  : "gap-3.5 px-3.5"
              }
            `}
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

          {/* FOOTER TEXT */}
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
