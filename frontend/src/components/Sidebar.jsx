return (
  <div className="flex min-h-screen w-full bg-app-bg font-sans">
    <Sidebar
      activePage={activePage}
      onNavigate={handleNavigate}
      isMobileOpen={isMobileOpen}
      onClose={() => setIsMobileOpen(false)}
      logoutLoading={logoutLoading}
    />

    <div className="flex min-h-screen min-w-0 flex-1 flex-col">
      {!isDeletedPage && (
        <Header
          user={user}
          onMenuClick={() => setIsMobileOpen((prev) => !prev)}
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onNotificationClick={handleNotificationClick}
        />
      )}

      <main className="min-w-0 flex-1 overflow-x-hidden bg-app-bg p-4 md:p-6">
        {renderPage()}
      </main>
    </div>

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
