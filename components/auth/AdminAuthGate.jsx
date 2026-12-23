"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { useAuth } from "../../hooks/useAuthContext";
import { LanguageDropdown } from "../ui/LanguageDropdown";
import {
  getLogoForTheme,
  getThemeServerSnapshot,
  getThemeSnapshot,
  subscribeTheme,
  syncDocumentFavicon,
} from "../../utils/themeFavicon";

export function AdminAuthGate({ children }) {
  const {
    isAuthenticated,
    authLoading,
    hasAdmin,
    statusError,
    login,
    register,
  } = useAuth();
  const [adminId, setAdminId] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    syncDocumentFavicon(theme);
  }, [theme]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--ab-bg)] text-[var(--ab-heading)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-[#11B2BF] border-t-transparent animate-spin" />
          <p className="font-sans text-xs font-semibold text-[var(--ab-text)]">
            Verifying admin session...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return children;
  }

  const isRegisterMode = !hasAdmin;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanId = adminId.trim();
    if (!cleanId || cleanId.length < 3) {
      setError("Admin ID kam se kam 3 characters ka hona chahiye.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegisterMode) {
        await register({
          adminId: cleanId,
          password,
          name: name.trim() || undefined,
        });
      } else {
        await login({ adminId: cleanId, password });
      }
      setPassword("");
    } catch (err) {
      setError(err?.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#071F29]">
      <div className="w-full max-w-md rounded-3xl bg-[var(--ab-surface)] border border-[var(--ab-border)] shadow-2xl overflow-hidden">
        <div className="bg-[#0B2D38] px-5 sm:px-7 py-4 sm:py-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 ring-2 ring-[#F4B331]/35 shadow-sm">
            <Image
              src={getLogoForTheme(theme)}
              alt="Africa's Bet"
              width={44}
              height={44}
              priority
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2">
            <LanguageDropdown darkSurface />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#11B2BF]/15 text-[#11B2BF] text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isRegisterMode ? "One-Time Setup" : "Admin Login"}
            </span>
          </div>
        </div>

        <div className="p-7 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A7985] dark:text-[#11B2BF]">
              {isRegisterMode ? (
                <>
                  <UserPlus className="w-3.5 h-3.5" /> Register First Admin
                </>
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" /> Secure Admin Access
                </>
              )}
            </div>
            <h2 className="font-heading font-bold text-lg text-[var(--ab-heading)]">
              {isRegisterMode
                ? "Register Admin ID & Password"
                : "Sign In to Deshboad"}
            </h2>
            <p className="font-sans text-xs text-[var(--ab-text)]">
              {isRegisterMode
                ? "1st time Admin ID aur password register karo (MongoDB me save hoga). Iske baad registration lock ho jayega aur sirf login ya edit kar paoge."
                : "Registration locked hai. Apne registered Admin ID aur password se login karo."}
            </p>
          </div>

          {statusError && (
            <div className="p-3 rounded-xl bg-[#FEF6E4] dark:bg-[#E7A92B]/10 border border-[#E7A92B]/40 text-xs font-medium text-[#7A5208] dark:text-[#F6C866]">
              Connection warning: {statusError}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 text-xs font-medium text-[#B42318] dark:text-[#FDA29B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--ab-heading)]">
                Admin ID *
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="e.g. Admin123"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
              />
            </div>

            {isRegisterMode && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[var(--ab-heading)]">
                  Admin Name
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sahil Joya"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--ab-heading)]">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--ab-text)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    isRegisterMode ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ab-text)] hover:text-[var(--ab-heading)] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] font-sans text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? isRegisterMode
                  ? "Registering..."
                  : "Signing In..."
                : isRegisterMode
                  ? "Register Admin & Generate Token"
                  : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
