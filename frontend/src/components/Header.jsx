import { useEffect, useRef, useState } from "react";
import {
  FiBell,
  FiUser,
  FiMenu,
  FiAlertCircle,
  FiClock,
  FiPackage,
  FiCheckCircle,
  FiInbox,
} from "react-icons/fi";

const notificationStyles = {
  LOW_STOCK: {
    label: "Stok Menipis",
    icon: FiAlertCircle,
    color: "text-orange-700",
    background: "bg-orange-100/70",
  },
  OUT_OF_STOCK: {
    label: "Stok Habis",
    icon: FiPackage,
    color: "text-red-700",
    background: "bg-red-100/70",
  },
  EXPIRING: {
    label: "Mendekati Kedaluwarsa",
    icon: FiClock,
    color: "text-amber-700",
    background: "bg-amber-100/70",
  },
  EXPIRED: {
    label: "Sudah Kedaluwarsa",
    icon: FiAlertCircle,
    color: "text-red-700",
    background: "bg-red-100/70",
  },
};

// Memeriksa status baca notifikasi
const isNotificationRead = (notification) => {
  const value = notification.read;

  return value === true || value === 1 || value === "1" || value === "true";
};

function Header({
  onMenuClick,
  user,
  notifications = [],
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const notificationList = Array.isArray(notifications)
    ? notifications
    : [];

  const unreadNotifications = notificationList.filter(
    (item) => !isNotificationRead(item),
  );

  const unreadCount = unreadNotifications.length;

  const hasPendingReadNotification =
    unreadCount === 0 && notificationList.length > 0;

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Klik notifikasi
  const handleNotificationClick = (notification) => {
    if (!isNotificationRead(notification)) {
      onMarkAsRead?.(notification.id);
    }

    setIsOpen(false);
    onNotificationClick?.(notification);
  };

  // Tandai semua sudah dibaca
  const handleMarkAllAsRead = () => {
    onMarkAllAsRead?.();
  };

  return (
    <header className="sticky top-0 z-40 flex h-[72px] shrink-0 items-center justify-between border-b border-app-border bg-app-card px-4 shadow-sm md:h-[84px] md:px-8">

      {/* LEFT SECTION */}
      <div className="flex items-center gap-3">

        {/* SIDEBAR TOGGLE BUTTON */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka atau tutup sidebar"
          title="Buka atau tutup sidebar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-default transition-all duration-200 hover:bg-primary-light hover:text-primary active:scale-95"
        >
          <FiMenu size={23} />
        </button>

        {/* NOTIFICATION */}
        <div className="relative" ref={dropdownRef}>

          {/* NOTIFICATION BUTTON */}
          <button
            type="button"
            aria-label={
              unreadCount > 0
                ? `Notifikasi, ${unreadCount} belum dibaca`
                : hasPendingReadNotification
                  ? "Masih ada notifikasi yang belum diselesaikan"
                  : "Tidak ada notifikasi aktif"
            }
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className="group relative flex h-10 w-10 shrink-0 items-center justify-center text-default"
          >
            {/* BELL ICON */}
            <FiBell
              className={`h-5 w-5 transition-all duration-200 ease-out group-hover:scale-125 group-active:scale-95 ${
                isOpen ? "scale-110 text-primary" : ""
              }`}
            />

            {/* NOTIFICATION BADGE */}
            {unreadCount > 0 ? (
              <span
                key={`unread-${unreadCount}`}
                className="absolute -right-0.5 top-0 z-20 flex h-5 min-w-5 origin-center items-center justify-center rounded-full border-2 border-app-card bg-red-500 px-1 text-[10px] font-extrabold leading-none text-white shadow-md transition-transform duration-200 ease-out group-hover:scale-125 group-active:scale-95"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : hasPendingReadNotification ? (
              <span
                className="absolute right-0 top-0 z-20 h-3.5 w-3.5 origin-center rounded-full border-2 border-app-card bg-yellow-400 shadow-md transition-transform duration-200 ease-out group-hover:scale-125 group-active:scale-95"
                aria-label="Masih ada notifikasi aktif"
              />
            ) : null}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          <div
            className={`
              fixed left-4 right-4 top-[80px] z-[60]
              w-auto max-w-[390px] overflow-hidden
              rounded-2xl border border-slate-200
              bg-slate-50 shadow-xl origin-top-left
              transition-all duration-200 ease-out
              sm:absolute sm:left-0 sm:right-auto sm:top-14
              sm:w-[390px]
              sm:max-w-[min(390px,calc(100vw-280px))]
              ${
                isOpen
                  ? "visible translate-y-0 scale-100 opacity-100"
                  : "invisible -translate-y-2 scale-[0.97] opacity-0 pointer-events-none"
              }
            `}
          >

            {/* DROPDOWN HEADER */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-100/80 px-4 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Notifikasi
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {unreadCount > 0
                    ? `${unreadCount} notifikasi belum dibaca`
                    : hasPendingReadNotification
                      ? `${notificationList.length} notifikasi masih aktif`
                      : "Tidak ada notifikasi aktif"}
                </p>
              </div>

              {/* MARK ALL AS READ */}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="shrink-0 text-xs font-semibold text-primary transition hover:opacity-70"
                >
                  Tandai semua dibaca
                </button>
              )}
            </div>

            {/* NOTIFICATION LIST */}
            <div className="max-h-[min(390px,60vh)] overflow-y-auto">
              {notificationList.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                    <FiInbox size={26} />
                  </div>

                  <h4 className="text-sm font-semibold text-slate-700">
                    Belum ada notifikasi
                  </h4>

                  <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-slate-500">
                    Notifikasi stok dan kedaluwarsa bahan baku akan muncul di
                    sini.
                  </p>
                </div>
              ) : (
                notificationList.map((notification) => {
                  const style =
                    notificationStyles[notification.type] ||
                    notificationStyles.LOW_STOCK;

                  const Icon = style.icon;
                  const isRead = isNotificationRead(notification);

                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className={`flex w-full items-start gap-3 border-b border-slate-200 px-4 py-4 text-left transition-colors duration-200 ${
                        !isRead
                          ? "bg-slate-200/70 hover:bg-slate-200"
                          : "bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      {/* NOTIFICATION ICON */}
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.background} ${style.color}`}
                      >
                        <Icon size={19} />
                      </div>

                      {/* NOTIFICATION CONTENT */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-800">
                            {notification.title || style.label}
                          </p>

                          {!isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                          )}
                        </div>

                        <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-slate-400">
                          {notification.time || ""}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* DROPDOWN FOOTER */}
            {notificationList.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-100/80 px-4 py-3">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <FiCheckCircle className="text-slate-500" />
                  <span>
                    Notifikasi stok bahan baku Kane Dimsum
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* USER PROFILE */}
      <div className="flex items-center gap-2.5 md:gap-3">
        <div className="text-right">
          <h2 className="text-xs font-bold text-heading md:text-sm">
            {user?.name || "Admin Kane Dimsum"}
          </h2>

          <p className="text-[10px] text-default md:text-[11px]">
            Administrator
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gray-500 text-white md:h-11 md:w-11">
          <FiUser className="h-6 w-6 md:h-7 md:w-7" />
        </div>
      </div>
    </header>
  );
}

export default Header;
