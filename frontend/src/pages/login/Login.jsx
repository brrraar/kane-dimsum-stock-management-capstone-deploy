import { useState } from "react";
import BrandLogo from "../../components/BrandLogo";
import dimsumImage from "../../assets/images/dimsum.png";
import api from "../../services/api";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        username: username.trim(),
        password,
      });

      onLogin(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-app-bg p-4 md:p-8">
      <section className="grid min-h-[560px] w-full max-w-[860px] overflow-hidden rounded-xl border border-app-border bg-app-card shadow-2xl shadow-black/15 md:grid-cols-[54.7%_45.3%]">

        {/* Left Section - Branding */}
        <div className="flex items-center justify-center bg-primary p-5 md:p-[37px_42px]">
          <div className="relative flex min-h-[380px] w-full flex-col overflow-hidden bg-app-bg md:min-h-[484px]">
            <div className="relative z-10 mt-24 text-center text-primary md:mt-[135px]">
              <p className="text-[13px] italic">
                "Try it <strong>once</strong>, and you'll{" "}
                <strong>never stop.</strong>"
              </p>

              <span className="mt-1 block pr-[22%] text-right text-2xl">
                かね
              </span>
            </div>

            <div className="absolute bottom-0 left-1/2 h-[360px] w-[110%] -translate-x-1/2 md:h-[400px] md:w-[110%]">
              <img
                src={dimsumImage}
                alt="Kane Dimsum"
                className="h-full w-full object-contain"
              />

              <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
                <BrandLogo size="normal" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div className="flex items-start justify-center bg-[linear-gradient(135deg,#f0f0f2_0%,#ffffff_50%,#f5f5f6_100%)] px-7 py-9 md:px-12">
          <div className="w-full max-w-[380px]">

            <header className="mb-[38px]">
              <h2 className="text-[15px] font-bold leading-relaxed text-primary">
                Kane Dimsum Stok
                <br />
                Management System
              </h2>
            </header>

            <div className="mb-5">
              <h1 className="text-base font-bold text-primary">
                Login
              </h1>

              <p className="text-xs text-default">
                Please enter your credentials.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-[13px]">

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-[10px] font-semibold text-heading"
                >
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  className="h-[39px] w-full rounded-lg border border-app-border bg-app-card px-3 text-xs text-default outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[10px] font-semibold text-heading"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-[39px] w-full rounded-lg border border-app-border bg-app-card px-3 pr-16 text-xs text-default outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-default transition hover:text-primary"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-[39px] w-full rounded-lg bg-primary text-xs font-semibold text-white transition hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Please wait..." : "Login"}
              </button>

            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;