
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
  isOpen = true,
  onClose,
  logoutLoading = false,
}) {
  const handleNavigate = (page) => {
    if (page === "Logout" && logoutLoading) return;

    onNavigate(page);
    onClose?.();
  };

  return (
    <>
      {/* OVERLAY MOBILE */}
      {isOpen && (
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
          flex h-screen w-[270px] shrink-0 flex-col
          border-r border-app-border bg-app-card shadow-xl
          transition-transform duration-300 ease-in-out

          ${isOpen ? "translate-x-0" : "-translate-x-full"}

          md:sticky md:top-0 md:z-20
          md:shadow-none
        `}
      >
        {/* HEADER SIDEBAR */}
        <div className="relative flex h-[84px] shrink-0 items-center justify-center bg-primary">
          <div className="text-center text-white">
            <h1 className="font-serif text-3xl font-bold leading-none tracking-tight">
              KanE
            </h1>
            <span className="text-[11px] tracking-[2px]">
              DIMSUM
            </span>
          </div>

          {/* TOMBOL TUTUP */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sidebar"
            className="
              absolute right-3 top-1/2
              flex h-9 w-9 -translate-y-1/2
              items-center justify-center
              rounded-lg text-white
              transition hover:bg-white/20
              active:scale-95
            "
          >
            <FiX size={22} />
          </button>
        </div>

        {/* MENU NAVIGASI */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 px-2 text-[11px] font-bold tracking-[1.2px] text-gray-400">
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
                      className={`
                        group flex w-full items-center gap-3.5
                        rounded-xl px-3.5 py-3 text-left text-sm
                        transition-all duration-200
                        active:scale-[0.98]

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
                          ${
                            isActive
                              ? "text-white"
                              : "text-gray-500 group-hover:text-primary"
                          }
                        `}
                      />

                      <span className="leading-snug">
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
            className="
              group flex w-full items-center gap-3.5
              rounded-xl px-3.5 py-3
              text-sm font-semibold text-primary
              transition hover:bg-primary-light
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            {logoutLoading ? (
              <FiLoader className="h-5 w-5 animate-spin" />
            ) : (
              <FiLogOut className="h-5 w-5" />
            )}

            <span>
              {logoutLoading ? "Memproses..." : "Keluar"}
            </span>
          </button>

          <p className="mt-3 text-center text-[10px] text-default">
            Kane Dimsum Management System
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
