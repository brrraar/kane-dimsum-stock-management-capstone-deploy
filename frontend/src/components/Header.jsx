import { useEffect, useRef, useState } from "react";
import {
  FiBell,
  FiUser,
  FiAlertCircle,
  FiClock,
  FiPackage,
  FiCheckCircle,
  FiInbox,
} from "react-icons/fi";

function Header({
  onMenuClick,
  user,
  notifications = [],
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "warning":
        return FiAlertCircle;
      case "stock":
        return FiPackage;
      case "success":
        return FiCheckCircle;
      case "reminder":
        return FiClock;
      default:
        return FiBell;
    }
  };

  const handleNotification = (notification) => {
    if (!notification.is_read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }

    if (onNotificationClick) {
      onNotificationClick(notification);
    }

    setShowNotifications(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-app-border bg-app-card px-4 md:px-7">

      {/* LEFT */}
      <div className="flex items-center gap-3">

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="
            flex items-center justify-center
            rounded-xl px-3 py-2
            text-sm font-semibold
            text-default
            transition
            hover:bg-primary-light
            hover:text-primary
            active:scale-95
            md:hidden
          "
        >
          Menu
        </button>

        <div>
          <h2 className="text-lg font-bold text-heading">
            Kane Dimsum
          </h2>

          <p className="hidden text-xs text-gray-500 sm:block">
            Sistem Manajemen Stok
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-3">

        {/* NOTIFICATION */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() =>
              setShowNotifications((previous) => !previous)
            }
            aria-label="Notifikasi"
            className="
              relative flex h-10 w-10
              items-center justify-center
              rounded-xl text-gray-500
              transition hover:bg-primary-light
              hover:text-primary
            "
          >
            <FiBell className="h-5 w-5" />

            {unreadCount > 0 && (
              <span className="
                absolute right-1 top-1
                flex h-[17px] min-w-[17px]
                items-center justify-center
                rounded-full bg-red-500
                px-1 text-[9px] font-bold
                text-white
              ">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* DROPDOWN NOTIFICATION */}
          {showNotifications && (
            <div className="
              absolute right-0 top-14
              z-50 w-[320px] max-w-[calc(100vw-24px)]
              overflow-hidden rounded-2xl
              border border-app-border
              bg-app-card shadow-xl
            ">
              <div className="
                flex items-center justify-between
                border-b border-app-border px-4 py-3
              ">
                <div>
                  <h3 className="text-sm font-bold text-heading">
                    Notifikasi
                  </h3>

                  <p className="text-xs text-gray-500">
                    {unreadCount} belum dibaca
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllAsRead}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Tandai semua
                  </button>
                )}
              </div>

              <div className="max-h-[350px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-10 text-gray-400">
                    <FiInbox className="mb-2 h-8 w-8" />

                    <p className="text-sm">
                      Belum ada notifikasi
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const NotificationIcon = getNotificationIcon(
                      notification.type
                    );

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() =>
                          handleNotification(notification)
                        }
                        className={`
                          flex w-full gap-3
                          border-b border-app-border
                          px-4 py-3 text-left
                          transition hover:bg-primary-light

                          ${
                            !notification.is_read
                              ? "bg-primary-light/40"
                              : ""
                          }
                        `}
                      >
                        <div className="
                          flex h-9 w-9 shrink-0
                          items-center justify-center
                          rounded-xl bg-primary-light
                          text-primary
                        ">
                          <NotificationIcon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-heading">
                            {notification.title}
                          </p>

                          <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                            {notification.message}
                          </p>

                          {notification.created_at && (
                            <p className="mt-1 text-[10px] text-gray-400">
                              {new Date(
                                notification.created_at
                              ).toLocaleString("id-ID")}
                            </p>
                          )}
                        </div>

                        {!notification.is_read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* PROFILE */}
        <div className="
          flex items-center gap-2
          border-l border-app-border pl-3
        ">
          <div className="
            flex h-9 w-9 items-center
            justify-center rounded-full
            bg-primary-light text-primary
          ">
            <FiUser className="h-5 w-5" />
          </div>

          <div className="hidden sm:block">
            <p className="max-w-[140px] truncate text-sm font-bold text-heading">
              {user?.name || user?.username || "Pengguna"}
            </p>

            <p className="text-xs text-gray-500">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
