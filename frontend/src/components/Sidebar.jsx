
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
          fixed inset-y-0 left-0 z-50
          flex shrink-0 flex-col
          border-r border-app-border
          bg-app-card shadow-xl
          transition-all duration-300 ease-in-out

          w-[280px]

          md:sticky md:top-0 md:z-30
          md:h-screen md:translate-x-0
          md:shadow-none md:overflow-visible

          ${
            isCollapsed
              ? "md:w-[76px]"
              : "md:w-[260px]"
          }

          ${
            isMobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* SIDEBAR HEADER */}
        <div
          className={`
            relative flex h-[84px] shrink-0
            items-center justify-center
            bg-primary text-white
            transition-all duration-300
          `}
        >
          <div className="text-center">
            <h1
              className={`
                font-serif font-bold leading-none tracking-tight
                transition-all duration-300
                ${
                  isCollapsed
                    ? "text-2xl"
                    : "text-3xl"
                }
              `}
            >
              {isCollapsed ? "K" : "KanE"}
            </h1>

            {!isCollapsed && (
              <span className="text-[11px] tracking-[2px]">
                DIMSUM
              </span>
            )}
          </div>

          {/* MOBILE CLOSE BUTTON */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white transition hover:bg-white/15 active:scale-95 md:hidden"
          >
            <FiX size={22} />
          </button>

          {/* DESKTOP COLLAPSE TOGGLE */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed
                ? "Buka sidebar"
                : "Kecilkan sidebar"
            }
            aria-expanded={!isCollapsed}
            title={
              isCollapsed
                ? "Buka sidebar"
                : "Kecilkan sidebar"
            }
            className="
              absolute -right-[17px] top-1/2 z-50
              hidden h-[62px] w-[35px]
              -translate-y-1/2
              items-center justify-center
              rounded-r-xl
              border border-l-0 border-white/20
              bg-primary text-white
              shadow-md
              transition-all duration-200
              hover:w-[40px] hover:brightness-110
              active:scale-95
              md:flex
            "
          >
            {isCollapsed ? (
              <FiChevronRight size={21} />
            ) : (
              <FiChevronLeft size={21} />
            )}
          </button>
        </div>

        {/* NAVIGATION */}
        <nav
          className={`
            flex-1 overflow-y-auto overflow-x-hidden
            py-6 transition-all duration-300
            ${
              isCollapsed
                ? "px-2"
                : "space-y-6 px-4"
            }
          `}
        >
          {menuGroups.map((group) => (
            <div
              key={group.title}
              className={isCollapsed ? "mb-4" : ""}
            >
              {/* GROUP TITLE */}
              {!isCollapsed && (
                <h2 className="mb-3 px-2 text-[11px] font-bold tracking-[1.2px] text-gray-400">
                  {group.title}
                </h2>
              )}

              <div
                className={`${
                  isCollapsed ? "space-y-2" : "space-y-1.5"
                }`}
              >
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.label;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavigate(item.label)}
                      title={isCollapsed ? item.label : undefined}
                      aria-label={item.label}
                      className={`
                        group relative flex w-full
                        items-center rounded-xl
                        text-sm
                        transition-all duration-200
                        ease-out active:scale-[0.98]

                        ${
                          isCollapsed
                            ? "h-12 justify-center px-0"
                            : "gap-3.5 px-3.5 py-3 text-left"
                        }

                        ${
                          isActive
                            ? "bg-primary font-semibold text-white shadow-md shadow-red-900/20"
                            : "font-medium text-default hover:bg-primary-light hover:text-primary"
                        }
                      `}
                    >
                      {/* MENU ICON */}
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

                      {/* MENU LABEL */}
                      {!isCollapsed && (
                        <span className="leading-snug">
                          {item.label}
                        </span>
                      )}

                      {/* ACTIVE INDICATOR */}
                      {isActive && isCollapsed && (
                        <span className="absolute -left-2 h-6 w-1 rounded-r-full bg-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div
          className={`
            shrink-0 border-t border-app-border
            transition-all duration-300
            ${
              isCollapsed
                ? "p-2"
                : "p-4"
            }
          `}
        >
          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={() => handleNavigate("Logout")}
            disabled={logoutLoading}
            title={isCollapsed ? "Keluar" : undefined}
            aria-label="Keluar"
            className={`
              group flex w-full items-center
              rounded-xl text-sm font-semibold
              text-primary
              transition-all duration-200
              hover:bg-primary-light
              active:scale-[0.98]
              disabled:cursor-not-allowed
              disabled:opacity-60

              ${
                isCollapsed
                  ? "h-12 justify-center px-0"
                  : "gap-3.5 px-3.5 py-3"
              }
            `}
          >
            {logoutLoading ? (
              <FiLoader className="h-5 w-5 shrink-0 animate-spin" />
            ) : (
              <FiLogOut className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            )}

            {!isCollapsed && (
              <span>
                {logoutLoading ? "Memproses..." : "Keluar"}
              </span>
            )}
          </button>

          {/* FOOTER TEXT */}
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
