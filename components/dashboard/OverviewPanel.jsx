"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Download,
  Gamepad2,
  Globe2,
  Layers,
  Loader2,
  Plus,
} from "lucide-react";
import { REGIONS } from "../../config/api.config";
import { useCatalog } from "../../hooks/useCatalogContext";
import { gamesService } from "../../services";
import { exportAllCatalogData } from "../../utils/exportCatalogData";
import { StatCard } from "../ui/StatCard";
import { Badge } from "../ui/Badge";
import { AddCountryModal } from "./AddCountryModal";
import { AddProviderModal } from "./AddProviderModal";
import { AddGameModal } from "./AddGameModal";

export function OverviewPanel() {
  const {
    countries,
    providers,
    stats,
    loading,
    addCountry,
    addProvider,
    refreshCatalog,
    pushToast,
  } = useCatalog();

  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [providerModalOpen, setProviderModalOpen] = useState(false);
  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [exportingAll, setExportingAll] = useState(false);

  const topProviders = useMemo(() => {
    return [...providers]
      .filter((p) => (p.gameCount || 0) > 0)
      .sort((a, b) => (b.gameCount || 0) - (a.gameCount || 0))
      .slice(0, 8);
  }, [providers]);

  const maxProviderGames = topProviders[0]?.gameCount || 1;

  const regionBreakdown = useMemo(() => {
    return REGIONS.map((region) => ({
      region,
      count: countries.filter((c) => c.region === region).length,
    }));
  }, [countries]);

  const handleQuickAddGame = async (payload) => {
    const created = await gamesService.create(payload);
    await refreshCatalog({ silent: true });
    pushToast({
      title: "Game added",
      description: `${created.name} · ${created.countryId} → ${created.providerId}`,
      variant: "success",
    });
    return created;
  };

  const handleDownloadAllData = async () => {
    if (exportingAll) return;
    setExportingAll(true);
    try {
      const result = await exportAllCatalogData();
      pushToast({
        title: "All data downloaded",
        description: `${result.countriesCount} countries, ${result.providersCount} providers, ${result.gamesCount.toLocaleString()} games exported (${result.fileName}).`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Download failed",
        description: err?.message || "Could not export catalog data.",
        variant: "error",
      });
    } finally {
      setExportingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#07222D] via-[#071D26] to-[#05151C] border border-white/12 p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_20px_48px_-20px_rgba(0,0,0,0.65)]">
        <div className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-[#11B2BF]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-[#E7A92B]/10 blur-3xl" />
        <div className="relative space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#11B2BF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#11B2BF]" />
            CATALOG CONTROL CENTER
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight">
            Manage{" "}
            <span className="text-[#E7A92B]">
              Countries, Providers &amp; Games
            </span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#ADC1C7] max-w-2xl">
            Country ID → Provider ID → Game hierarchy backed by MongoDB. Add,
            edit, or delete records cleanly.
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadAllData}
            disabled={exportingAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white cursor-pointer transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {exportingAll ? (
              <Loader2 className="w-4 h-4 text-[#11B2BF] animate-spin" />
            ) : (
              <Download className="w-4 h-4 text-[#11B2BF]" />
            )}
            {exportingAll ? "Downloading..." : "Download All Data"}
          </button>
          <button
            type="button"
            onClick={() => setCountryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white cursor-pointer transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-[#11B2BF]" /> Add Country
          </button>
          <button
            type="button"
            onClick={() => setProviderModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white cursor-pointer transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-[#11B2BF]" /> Add Provider
          </button>
          <button
            type="button"
            onClick={() => setGameModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E7A92B] to-[#F3BA45] hover:brightness-105 text-xs font-bold text-[#071F29] shadow-[0_10px_22px_-8px_rgba(231,169,43,0.6)] cursor-pointer transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" /> Add Game
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Games"
          value={stats.totalGames.toLocaleString()}
          subtext="Available across mobile & desktop feeds"
          icon={Gamepad2}
          accent="gold"
          loading={loading}
        />
        <StatCard
          label="Total Providers"
          value={stats.totalProviders.toLocaleString()}
          subtext="Registered studios linked to countries"
          icon={Building2}
          accent="teal"
          loading={loading}
        />
        <StatCard
          label="Active Countries"
          value={stats.totalCountries.toLocaleString()}
          subtext="African regional markets configured"
          icon={Globe2}
          accent="green"
          loading={loading}
        />
        <StatCard
          label="Studios With Games"
          value={stats.activeStudios.toLocaleString()}
          subtext={`${Math.max(0, stats.totalProviders - stats.activeStudios)} pending game titles`}
          icon={Layers}
          accent="blue"
          loading={loading}
        />
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 shadow-[0_10px_28px_-16px_rgba(7,31,41,0.3)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold text-lg text-[var(--ab-heading)]">
                Top Providers by Game Count
              </h3>
              <p className="font-sans text-xs text-[var(--ab-text)]">
                Click any studio to inspect or add games.
              </p>
            </div>
            <Link
              href="/providers"
              className="inline-flex items-center gap-1 font-sans text-xs font-bold text-[#0A7985] dark:text-[#11B2BF] hover:underline"
            >
              All providers <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-9 rounded-xl bg-black/5 dark:bg-white/5 animate-pulse"
                />
              ))
            ) : topProviders.length === 0 ? (
              <p className="font-sans text-xs text-[var(--ab-text)]">
                No provider game data loaded yet.
              </p>
            ) : (
              topProviders.map((provider) => {
                const pct = Math.max(
                  4,
                  Math.round(((provider.gameCount || 0) / maxProviderGames) * 100)
                );
                return (
                  <Link
                    key={provider.providerId}
                    href={`/games?countryId=${encodeURIComponent(provider.countryId)}&provider=${encodeURIComponent(provider.providerId)}`}
                    className="block group space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs font-sans">
                      <span className="font-semibold text-[var(--ab-heading)] group-hover:text-[#0A7985] dark:group-hover:text-[#11B2BF] transition-colors flex items-center gap-2">
                        <Badge variant="teal">{provider.providerId}</Badge>
                        {provider.name}
                      </span>
                      <span className="font-bold text-[var(--ab-heading)]">
                        {provider.gameCount.toLocaleString()} games
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--ab-bg)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0A7985] to-[#11B2BF] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 shadow-[0_10px_28px_-16px_rgba(7,31,41,0.3)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold text-lg text-[var(--ab-heading)]">
                Markets by Region
              </h3>
              <p className="font-sans text-xs text-[var(--ab-text)]">
                Distribution across African regions.
              </p>
            </div>
            <Link
              href="/countries"
              className="inline-flex items-center gap-1 font-sans text-xs font-bold text-[#0A7985] dark:text-[#11B2BF] hover:underline"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {regionBreakdown.map((item) => (
              <div
                key={item.region}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)]"
              >
                <span className="font-sans text-sm font-medium text-[var(--ab-heading)]">
                  {item.region}
                </span>
                <Badge variant={item.count > 0 ? "gold" : "neutral"}>
                  {item.count} {item.count === 1 ? "country" : "countries"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddCountryModal
        open={countryModalOpen}
        onClose={() => setCountryModalOpen(false)}
        onSubmit={addCountry}
      />
      <AddProviderModal
        open={providerModalOpen}
        onClose={() => setProviderModalOpen(false)}
        onSubmit={addProvider}
        countries={countries}
      />
      <AddGameModal
        open={gameModalOpen}
        onClose={() => setGameModalOpen(false)}
        onSubmit={handleQuickAddGame}
        countries={countries}
        providers={providers}
      />
    </div>
  );
}
