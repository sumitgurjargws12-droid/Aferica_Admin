"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Building2,
  ChevronRight,
  Gamepad2,
  Globe2,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuthContext";
import { useCatalog } from "../../hooks/useCatalogContext";
import { LanguageDropdown } from "../ui/LanguageDropdown";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  getLogoForTheme,
  getThemeServerSnapshot,
  getThemeSnapshot,
  subscribeTheme,
  syncDocumentFavicon,
} from "../../utils/themeFavicon";

export function DashboardShell({
  title,
  subtitle,
  actions = null,
  children,
}) {
  const pathname = usePathname();
  const { admin } = useAuth();
  const { stats, loading, error, apiConnected, refreshCatalog } = useCatalog();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    syncDocumentFavicon(theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_STORAGE_KEY, next);
    syncDocumentFavicon(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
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
    {
      label: "Performance",
      href: "/performance",
      icon: BarChart3,
      count: null,
    },
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const onAdminPage = pathname.startsWith("/admin");

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#07202B] via-[#061922] to-[#041218] border-r border-white/10 text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0 group">
          <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 ring-2 ring-[#F4B331]/35 shadow-sm transition-transform group-hover:scale-[1.03]">
            <Image
              src={getLogoForTheme(theme)}
              alt="Africa's Bet"
              width={44}
              height={44}
              priority
              className="w-full h-full object-cover"
            />
          </div>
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

      <div className="px-5 pt-6 pb-2">
        <span className="font-sans text-[10px] font-bold uppercase tracking-[0.22em] text-[#11B2BF]">
          PLATFORM DASHBOARD
        </span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1.5">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-sans text-sm transition-all ${active
                  ? "bg-gradient-to-r from-[#E7A92B] to-[#F3BA45] text-[#071F29] font-bold shadow-[0_8px_20px_-8px_rgba(231,169,43,0.65)]"
                  : "text-[#B4C8CE] hover:text-white hover:bg-white/[0.07] font-medium"
                }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? "text-[#071F29]" : "text-[#11B2BF]"
                    }`}
                />
                <span>{item.label}</span>
              </span>
              {item.count !== null && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${active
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

      {/* Connection Footer */}
      <div
        className={`p-3.5 mx-3 mt-3 mb-12 rounded-2xl border backdrop-blur-xs transition-all ${apiConnected
            ? "bg-[#22C55E]/10 border-[#22C55E]/35 shadow-[0_0_20px_-8px_rgba(34,197,94,0.45)]"
            : "bg-[#EF4444]/10 border-[#EF4444]/40 shadow-[0_0_20px_-8px_rgba(239,68,68,0.5)]"
          }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2.5 font-sans text-xs font-bold text-white">
            <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${apiConnected ? "bg-[#22C55E]" : "bg-[#EF4444]"
                  }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${apiConnected
                    ? "bg-[#22C55E] shadow-[0_0_12px_2px_rgba(34,197,94,0.9)]"
                    : "bg-[#EF4444] shadow-[0_0_12px_2px_rgba(239,68,68,0.9)]"
                  }`}
              />
            </span>
            <span className={apiConnected ? "text-[#4ADE80]" : "text-[#F87171]"}>
              Connected
            </span>
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh catalog data"
            className="p-1.5 rounded-lg text-[#ADC1C7] hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-[var(--ab-heading)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-xs flex"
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
        <header className="sticky top-0 z-30 bg-[var(--ab-surface)]/85 backdrop-blur-xl border-b border-[var(--ab-border)] px-4 sm:px-8 py-4 shadow-[0_4px_24px_-16px_rgba(0,0,0,0.2)]">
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
                <h1 className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-[var(--ab-heading)] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="font-sans text-xs sm:text-sm text-[var(--ab-text)] truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2.5">
              {actions}
              {admin && (
                <Link
                  href="/admin"
                  title="Open Admin Account & Password Settings"
                  className={`inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border transition-all cursor-pointer ${onAdminPage
                      ? "bg-[#FEF6E4] dark:bg-[#E7A92B]/15 border-[#E7A92B] shadow-[0_4px_14px_-6px_rgba(231,169,43,0.6)]"
                      : "bg-[var(--ab-bg)] border-[var(--ab-border)] hover:border-[#11B2BF] hover:shadow-xs"
                    }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0B2D38] to-[#071F29] text-[#E7A92B] flex items-center justify-center font-heading font-extrabold text-[11px] border border-white/10">
                    {(admin.name || admin.adminId || "A").slice(0, 2).toUpperCase()}
                  </span>
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-xs font-bold text-[var(--ab-heading)] max-w-28 truncate">
                      {admin.name || admin.adminId}
                    </div>
                    <div className="font-mono text-[10px] text-[#0A7985] dark:text-[#11B2BF]">
                      Admin Account
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--ab-text)] hidden sm:block" />
                </Link>
              )}
              <LanguageDropdown />
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] transition-all cursor-pointer"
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
                      {error}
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
