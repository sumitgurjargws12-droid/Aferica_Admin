"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  Gamepad2,
  Globe2,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  X,
} from "lucide-react";
import { API_CONFIG } from "@/config/api.config";
import { useCatalog } from "@/hooks/useCatalogContext";

function subscribeTheme(callback) {
  window.addEventListener("deshboad-theme-change", callback);
  return () => window.removeEventListener("deshboad-theme-change", callback);
}

function getThemeSnapshot() {
  return document.documentElement.dataset.theme || "light";
}

function getThemeServerSnapshot() {
  return "light";
}

export function DashboardShell({
  title,
  subtitle,
  actions = null,
  children,
}) {
  const pathname = usePathname();
  const { stats, loading, error, apiConnected, refreshCatalog } = useCatalog();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("africas-bet-deshboad-theme", next);
    window.dispatchEvent(new Event("deshboad-theme-change"));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshCatalog({ silent: false });
    } finally {
      setRefreshing(false);
    }
  };

  const navItems = [
    { label: "Overview", href: "/", icon: LayoutDashboard, count: null },
    {
      label: "Countries",
      href: "/countries",
      icon: Globe2,
      count: stats.totalCountries,
    },
    {
      label: "Providers",
      href: "/providers",
      icon: Building2,
      count: stats.totalProviders,
    },
    {
      label: "Games",
      href: "/games",
      icon: Gamepad2,
      count: stats.totalGames,
    },
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#071F29] text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <Image
            src="/AfricaBet_Logo_Full_OnDark.svg"
            alt="Africa's Bet"
            width={136}
            height={42}
            priority
            className="h-10 w-auto"
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#ADC1C7] hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#11B2BF]">
          PLATFORM DESHBOAD
        </span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-sans text-sm font-medium transition-all ${
                active
                  ? "bg-[#E7A92B] text-[#071F29] font-bold shadow-sm"
                  : "text-[#ADC1C7] hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.count !== null && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    active
                      ? "bg-[#071F29]/15 text-[#071F29]"
                      : "bg-white/10 text-[#DCE8EA]"
                  }`}
                >
                  {loading ? "…" : item.count.toLocaleString()}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* API Connection Footer */}
      <div className="p-4 m-3 rounded-2xl bg-[#0F313C] border border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-sans text-xs font-semibold text-white">
            <span
              className={`w-2 h-2 rounded-full ${
                apiConnected ? "bg-[#1D9D69]" : "bg-[#C73A32]"
              }`}
            />
            {apiConnected ? "API Connected" : "API Offline"}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh catalog data"
            className="p-1.5 rounded-lg text-[#ADC1C7] hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="font-mono text-[11px] text-[#ADC1C7] truncate">
          BackEnd: {API_CONFIG.baseUrl}
        </div>

        <a
          href={API_CONFIG.frontendUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold text-[#11B2BF] hover:underline"
        >
          Open FrontEnd site <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--ab-bg)] text-[var(--ab-heading)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-xs flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[var(--ab-surface)]/90 backdrop-blur-md border-b border-[var(--ab-border)] px-4 sm:px-8 py-4">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-xl border border-[var(--ab-border)] text-[var(--ab-heading)] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-heading font-bold text-xl sm:text-2xl text-[var(--ab-heading)] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="font-sans text-xs sm:text-sm text-[var(--ab-text)] truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {actions}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] transition-colors cursor-pointer"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#E7A92B]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0A7985]" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-[1440px] mx-auto space-y-6">
            {error && (
              <div className="p-4 rounded-2xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#C73A32] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-heading font-bold text-sm text-[#8A1C16] dark:text-[#FDA29B]">
                      API connection issue
                    </div>
                    <p className="font-sans text-xs text-[#8A1C16]/90 dark:text-[#FDA29B]/90">
                      {error} (Target: <code>{API_CONFIG.baseUrl}</code>)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="px-4 py-2 rounded-xl bg-[#C73A32] text-white font-sans text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
