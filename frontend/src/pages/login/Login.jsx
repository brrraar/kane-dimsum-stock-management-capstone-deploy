
import { useState } from "react";
import {
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiLogIn,
} from "react-icons/fi";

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
    <main className="flex min-h-screen items-center justify-center bg-app-bg p-4 sm:p-6 md:p-8">
      <section className="grid min-h-[580px] w-full max-w-[860px] grid-cols-1 overflow-hidden rounded-2xl border border-app-border bg-app-card shadow-2xl shadow-black/10 md:min-h-[560px] md:grid-cols-[54.7%_45.3%]">

        {/* LEFT CARD - Hidden on Mobile */}
        <div className="relative hidden items-center justify-center bg-primary p-5 md:flex md:p-[37px_42px]">
          <div className="relative flex min-h-[484px] w-full flex-col overflow-hidden bg-app-bg">
            <div className="relative z-10 mt-[135px] text-center text-primary">
              <p className="text-[13px] italic">
                "Try it <strong>once</strong>, and you'll{" "}
                <strong>never stop.</strong>"
              </p>

              <span className="mt-1 block pr-[22%] text-right text-2xl">
                かね
              </span>
            </div>

            <div className="absolute bottom-0 left-1/2 h-[400px] w-[110%] -translate-x-1/2">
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

        {/* RIGHT CARD - LOGIN */}
        <div className="flex items-center justify-center bg-[linear-gradient(135deg,#f0f0f2_0%,#ffffff_50%,#f5f5f6_100%)] px-6 py-12 sm:px-10 md:px-12 md:py-10">
          <div className="w-full max-w-[380px]">

            {/* BRAND TITLE */}
            <header className="mb-12 text-center sm:mb-14">
              <h2 className="text-[24px] font-extrabold leading-tight tracking-tight text-primary sm:text-[27px] md:text-[23px] lg:text-[25px]">
                Kane Dimsum Stok
                <br />
                Management System
              </h2>
            </header>

            {/* LOGIN TITLE */}
            <div className="mb-7">
              <h1 className="text-xl font-bold tracking-tight text-primary">
                Login
              </h1>

              <p className="mt-1 text-sm text-default">
                Please enter your credentials.
              </p>
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* USERNAME */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-xs font-semibold text-heading"
                >
                  Username
                </label>

                <div className="relative">
                  <FiUser
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  />

                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Enter your username"
                    autoComplete="username"
                    className="h-12 w-full rounded-xl border border-app-border bg-app-card pl-11 pr-4 text-sm text-default outline-none transition duration-200 placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-semibold text-heading"
                >
                  Password
                </label>

                <div className="relative">
                  <FiLock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-12 w-full rounded-xl border border-app-border bg-app-card pl-11 pr-16 text-sm text-default outline-none transition duration-200 placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-base text-gray-400 transition hover:text-primary"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white shadow-md shadow-primary/20 transition duration-200 hover:bg-primary-hover hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiLogIn className="text-base" />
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
