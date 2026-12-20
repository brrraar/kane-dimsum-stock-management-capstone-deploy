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
    items: [
      {
        label: "Dashboard",
        icon: FiGrid,
      },
    ],
  },
  {
    title: "MASTER DATA",
    items: [
      {
        label: "Master Data Bahan Baku",
        icon: FiBox,
      },
    ],
  },
  {
    title: "TRANSAKSI",
    items: [
      {
        label: "Persediaan Bahan Baku",
        icon: FiPackage,
      },
      {
        label: "Stok Masuk",
        icon: FiArrowDownCircle,
      },
      {
        label: "Stok Keluar",
        icon: FiArrowUpCircle,
      },
      {
        label: "Stok Opname",
        icon: FiClipboard,
      },
    ],
  },
  {
    title: "INFORMASI",
    items: [
      {
        label: "Riwayat Stok",
        icon: FiClock,
      },
      {
        label: "Laporan Stok",
        icon: FiFileText,
      },
      {
        label: "Chatbot AI",
        icon: FiMessageCircle,
      },
      {
        label: "Prediksi Penjualan",
        icon: FiTrendingUp,
      },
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
      {/* OVERLAY MOBILE */}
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
          flex h-screen shrink-0 flex-col
          border-r border-app-border
          bg-app-card shadow-xl
          transition-all duration-300 ease-in-out

          w-[260px]

          md:sticky md:top-0 md:z-30
          md:h-screen md:translate-x-0
          md:shadow-none

          ${
            isCollapsed
              ? "md:w-[68px]"
              : "md:w-[260px]"
          }

          ${
            isMobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* ==================================
            LOGO DAN TOGGLE SIDEBAR
        ================================== */}
        <div
          className={`
            relative flex h-[84px] shrink-0
            items-center justify-center
            bg-primary text-white
            transition-all duration-300
            ${isCollapsed ? "md:px-1" : "px-4"}
          `}
        >
          {/* LOGO */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={
              isCollapsed
                ? "Perlebar sidebar"
                : "Persempit sidebar"
            }
            aria-label={
              isCollapsed
                ? "Perlebar sidebar"
                : "Persempit sidebar"
            }
            className="
              flex h-full w-full
              items-center justify-center
              rounded-lg
              transition-all duration-200
              hover:bg-white/10
              active:scale-95
            "
          >
            {isCollapsed ? (
              <div className="text-center">
                <h1 className="font-serif text-3xl font-bold leading-none tracking-tight">
                  K
                </h1>
              </div>
            ) : (
              <div className="text-center">
                <h1 className="font-serif text-3xl font-bold leading-none tracking-tight">
                  KanE
                </h1>

                <span className="text-[11px] tracking-[2px]">
                  DIMSUM
                </span>
              </div>
            )}
          </button>

          {/* TOMBOL TUTUP MOBILE */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="
              absolute right-3 top-1/2
              -translate-y-1/2
              rounded-lg p-2
              text-white
              transition
              hover:bg-white/15
              active:scale-95
              md:hidden
            "
          >
            <FiX size={21} />
          </button>
        </div>

        {/* ==================================
            MENU NAVIGASI
        ================================== */}
        <nav
          className={`
            flex-1 overflow-y-auto overflow-x-hidden
            py-6
            transition-all duration-300
            ${isCollapsed ? "px-2 md:px-1.5" : "px-4"}
          `}
        >
          {menuGroups.map((group) => (
            <div
              key={group.title}
              className="mb-6"
            >
              {/* KATEGORI MENU */}
              {!isCollapsed && (
                <h2 className="mb-3 px-2 text-[11px] font-bold tracking-[1.2px] text-gray-400">
                  {group.title}
                </h2>
              )}

              {/* DAFTAR MENU */}
              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const isActive =
                    activePage === item.label;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      title={
                        isCollapsed
                          ? item.label
                          : undefined
                      }
                      onClick={() =>
                        handleNavigate(item.label)
                      }
                      className={`
                        group relative
                        flex w-full
                        items-center
                        rounded-xl
                        py-3
                        text-sm
                        transition-all duration-200
                        ease-out
                        active:scale-[0.98]

                        ${
                          isCollapsed
                            ? "justify-center px-0"
                            : "gap-3.5 px-3.5 text-left"
                        }

                        ${
                          isActive
                            ? "bg-primary font-semibold text-white shadow-md shadow-red-900/20"
                            : "font-medium text-default hover:bg-primary-light hover:text-primary"
                        }
                      `}
                    >
                      {/* ICON */}
                      <Icon
                        className={`
                          h-[20px] w-[20px]
                          shrink-0
                          transition-transform
                          duration-200
                          ease-out

                          ${
                            isActive
                              ? "text-white"
                              : "text-gray-500 group-hover:scale-110 group-hover:text-primary"
                          }
                        `}
                      />

                      {/* LABEL */}
                      <span
                        className={`
                          leading-snug
                          transition-all duration-200
                          ${
                            isCollapsed
                              ? "hidden"
                              : "block"
                          }
                        `}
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

        {/* ==================================
            LOGOUT
        ================================== */}
        <div
          className={`
            shrink-0
            border-t border-app-border
            transition-all duration-300
            ${isCollapsed ? "p-2 md:px-1.5" : "p-4"}
          `}
        >
          <button
            type="button"
            onClick={() => handleNavigate("Logout")}
            disabled={logoutLoading}
            title={
              isCollapsed
                ? "Keluar"
                : undefined
            }
            className={`
              group flex w-full
              items-center
              rounded-xl
              py-3
              text-sm font-semibold
              text-primary
              transition-all duration-200
              ease-out
              hover:bg-primary-light
              active:scale-[0.98]
              disabled:cursor-not-allowed
              disabled:opacity-60

              ${
                isCollapsed
                  ? "justify-center px-0"
                  : "gap-3.5 px-3.5"
              }
            `}
          >
            {logoutLoading ? (
              <FiLoader className="h-5 w-5 shrink-0 animate-spin" />
            ) : (
              <FiLogOut
                className="
                  h-5 w-5 shrink-0
                  transition-transform
                  duration-200
                  group-hover:scale-110
                "
              />
            )}

            <span
              className={
                isCollapsed ? "hidden" : "block"
              }
            >
              {logoutLoading
                ? "Memproses..."
                : "Keluar"}
            </span>
          </button>

          {/* FOOTER */}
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
