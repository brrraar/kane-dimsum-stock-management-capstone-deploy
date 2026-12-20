import { useEffect, useState } from "react";
import BrandLogo from "./components/BrandLogo";
import DashboardLayout from "./components/DashboardLayout";
import Login from "./pages/login/Login";
import api from "./services/api";

function App() {
  const [currentPage, setCurrentPage] = useState("splash");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await api.get("/auth/me");

        setUser(response.data.data);
        setCurrentPage("dashboard");
      } catch (error) {
        setUser(null);
        setCurrentPage("splash");
      } finally {
        setCheckingSession(false);
      }
    };

    checkSession();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentPage("dashboard");
  };

  const handleLogout = async () => {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);

      await api.post("/auth/logout");

      setUser(null);
      setCurrentPage("login");
    } catch (error) {
      console.error("Logout gagal:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-app-bg">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
          <p className="text-sm font-medium text-default">
            Memeriksa sesi login...
          </p>
        </div>
      </main>
    );
  }

  if (currentPage === "dashboard" && user) {
    return (
      <DashboardLayout
        user={user}
        onLogout={handleLogout}
        logoutLoading={logoutLoading}
      />
    );
  }

  if (currentPage === "login") {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-12 bg-[#a00000]">
      <BrandLogo size="large" />

      <button
        type="button"
        onClick={() => setCurrentPage("login")}
        className="rounded-lg bg-white px-10 py-3 text-sm font-semibold text-[#a00000] shadow-lg transition duration-200 hover:bg-gray-100 active:scale-95"
      >
        Masuk
      </button>
    </main>
  );
}

export default App;
