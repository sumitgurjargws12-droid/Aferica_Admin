"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { analyticsService } from "../../services";
import { useCatalog } from "../../hooks/useCatalogContext";
import { StatCard } from "../ui/StatCard";
import { Badge } from "../ui/Badge";
import { BarChartCard } from "../charts/BarChartCard";
import { DonutChartCard } from "../charts/DonutChartCard";
import { LineChartCard } from "../charts/LineChartCard";

export function PerformancePanel() {
  const { countries, providers, stats, pushToast } = useCatalog();
  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await analyticsService.getOverview();
      setAnalytics(data);
      setAnalyticsError("");
    } catch (err) {
      setAnalytics(null);
      setAnalyticsError(
        err?.message || "Unable to fetch live analytics from BackEnd."
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    analyticsService
      .getOverview()
      .then((data) => {
        if (active) {
          setAnalytics(data);
          setAnalyticsError("");
        }
      })
      .catch((err) => {
        if (active) {
          setAnalytics(null);
          setAnalyticsError(
            err?.message || "Unable to fetch live analytics from BackEnd."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadAnalytics({ silent: true });
      pushToast({
        title: "Performance metrics refreshed",
        description: "Latest catalog & system analytics loaded.",
        variant: "success",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const fallbackTopProviders = useMemo(() => {
    return [...providers]
      .filter((p) => (p.gameCount || 0) > 0)
      .sort((a, b) => (b.gameCount || 0) - (a.gameCount || 0))
      .slice(0, 10);
  }, [providers]);

  const topProviderBars = useMemo(() => {
    const list = analytics?.topProviders || fallbackTopProviders;
    return list.map((p) => ({
      key: p.providerId || p.slug,
      badge: p.providerId || p.code,
      label: p.name,
      value: p.gameCount || 0,
    }));
  }, [analytics, fallbackTopProviders]);

  const groupBars = useMemo(() => {
    if (analytics?.providersByGroup) {
      return analytics.providersByGroup.map((g) => ({
        key: g.group,
        label: `Group ${g.group}`,
        value: g.count,
      }));
    }
    const groups = ["0-9", "A-C", "D-F", "G-L", "M-Z"];
    return groups.map((g) => ({
      key: g,
      label: `Group ${g}`,
      value: providers.filter((p) => p.group === g).length,
    }));
  }, [analytics, providers]);

  const regionBars = useMemo(() => {
    if (analytics?.regions) {
      return analytics.regions.map((r) => ({
        key: r.region,
        label: r.region,
        value: r.countries,
      }));
    }
    const counts = new Map();
    countries.forEach((c) =>
      counts.set(c.region, (counts.get(c.region) || 0) + 1)
    );
    return [...counts.entries()].map(([region, count]) => ({
      key: region,
      label: region,
      value: count,
    }));
  }, [analytics, countries]);

  const totals = analytics?.totals || stats;
  const sys = analytics?.systemPerformance || null;

  const platformSegments = useMemo(() => {
    const both = analytics?.totals?.bothPlatformGames ?? 0;
    const mobOnly = analytics?.totals?.mobileOnlyGames ?? 0;
    const deskOnly = analytics?.totals?.desktopOnlyGames ?? 0;
    return [
      { label: "Mobile + Desktop", value: both, color: "#11B2BF" },
      { label: "Mobile Only", value: mobOnly, color: "#E7A92B" },
      { label: "Desktop Only", value: deskOnly, color: "#2E6ED7" },
    ];
  }, [analytics]);

  const performanceOverviewSegments = [
    {
      label: "Availability",
      value: sys?.availability ?? 0,
      displayValue: sys ? `${sys.availability}%` : "—",
      color: "#1D9D69",
    },
    {
      label: "API Speed",
      value: sys?.transactionSpeed ?? 0,
      displayValue: sys ? `${sys.transactionSpeed}%` : "—",
      color: "#2E6ED7",
    },
    {
      label: "Mobile Coverage",
      value: sys?.mobileResponsiveness ?? 0,
      displayValue: sys ? `${sys.mobileResponsiveness}%` : "—",
      color: "#6D4AC3",
    },
    {
      label: "Security",
      value: sys?.securityEncryption ?? 0,
      displayValue: sys ? `${sys.securityEncryption}%` : "—",
      color: "#E7A92B",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#071F29] border border-white/10 p-6 sm:p-7 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-[#11B2BF]">
              CHART PERFORMANCE &amp; ANALYTICS
            </span>
            {analytics?.apiHealth && (
              <Badge variant="green">
                <Database className="w-3 h-3" /> DB {analytics.apiHealth.database} ·{" "}
                {analytics.apiHealth.queryTimeMs}ms
              </Badge>
            )}
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight">
            System Reliability &amp;{" "}
            <span className="text-[#E7A92B]">Catalog Performance</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#ADC1C7] max-w-2xl">
            Live charts computed from MongoDB aggregations for providers, games,
            device compatibility, and platform SLA indicators.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] font-sans text-xs font-bold cursor-pointer shrink-0 disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh Charts"}
        </button>
      </div>

      {/* Live Analytics Warning if endpoint failed */}
      {analyticsError && !loading && (
        <div className="p-4 rounded-2xl bg-[#FEF6E4] dark:bg-[#E7A92B]/10 border border-[#E7A92B]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7A5208] dark:text-[#F6C866]">
          <span>Live analytics warning: {analyticsError}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-lg bg-[#E7A92B] text-[#071F29] font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Availability"
          value={sys ? `${sys.availability}%` : "—"}
          subtext={`${(totals.totalTrackedRequests ?? 0).toLocaleString()} tracked requests (7d)`}
          icon={Activity}
          accent="green"
          loading={loading}
        />
        <StatCard
          label="API Speed Score"
          value={sys ? `${sys.transactionSpeed}%` : "—"}
          subtext={`Avg response latency: ${sys?.avgResponseMs ?? analytics?.apiHealth?.queryTimeMs ?? 0} ms`}
          icon={Zap}
          accent="blue"
          loading={loading}
        />
        <StatCard
          label="Mobile Support"
          value={sys ? `${sys.mobileResponsiveness}%` : "—"}
          subtext={`${(analytics?.totals?.mobileGames ?? 0).toLocaleString()} of ${(totals.totalGames ?? 0).toLocaleString()} games`}
          icon={Smartphone}
          accent="teal"
          loading={loading}
        />
        <StatCard
          label="Security & Stability"
          value={sys ? `${sys.systemStability}%` : "—"}
          subtext={`Security ${sys?.securityEncryption ?? 0}% · ${(analytics?.totals?.gamesWithLinks ?? 0).toLocaleString()} games with links`}
          icon={ShieldCheck}
          accent="gold"
          loading={loading}
        />
      </div>

      {/* Row 2: Weekly Trend + Overall Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <LineChartCard
            title="Performance Over Time (Last 7 Days)"
            subtitle="Real daily API uptime, response speed, mobile game ratio, and security."
            data={sys?.weeklyTrend || []}
            yMin={0}
            yMax={100}
            series={[
              { key: "availability", label: "Availability", color: "#1D9D69" },
              { key: "speed", label: "Speed", color: "#2E6ED7" },
              { key: "mobile", label: "Mobile", color: "#6D4AC3" },
              { key: "security", label: "Security", color: "#E7A92B" },
            ]}
            loading={loading}
          />
        </div>

        <div className="lg:col-span-5">
          <DonutChartCard
            title="Performance Overview"
            subtitle="Live composite score from MongoDB & API telemetry."
            segments={performanceOverviewSegments}
            centerValue={sys ? `${sys.overall}%` : "—"}
            centerLabel="OVERALL"
            loading={loading}
          />
        </div>
      </div>

      {/* Row 3: Top Providers Bar Chart + Platform Compatibility Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <BarChartCard
            title="Top 10 Providers by Game Count"
            subtitle="Live breakdown from the Games catalog."
            items={topProviderBars}
            valueSuffix=" games"
            loading={loading}
            action={
              <Link
                href="/providers"
                className="inline-flex items-center gap-1 font-sans text-xs font-bold text-[#0A7985] dark:text-[#11B2BF] hover:underline shrink-0"
              >
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
        </div>

        <div className="lg:col-span-5">
          <DonutChartCard
            title="Device Compatibility"
            subtitle="Distribution of mobile and desktop support across games."
            segments={platformSegments}
            centerValue={(totals.totalGames || 0).toLocaleString()}
            centerLabel="GAMES"
            loading={loading}
          />
        </div>
      </div>

      {/* Row 4: Provider Group Distribution + Regional Markets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartCard
          title="Providers by Alphabetical Group"
          subtitle="Studio distribution across directory groups."
          items={groupBars}
          valueSuffix=" studios"
          barColor="from-[#6D4AC3] to-[#2E6ED7]"
          loading={loading}
        />

        <BarChartCard
          title="Countries by Region"
          subtitle="Active markets across African sub-regions."
          items={regionBars}
          valueSuffix=" countries"
          barColor="from-[#B57B0D] to-[#E7A92B]"
          loading={loading}
          action={
            <Link
              href="/countries"
              className="inline-flex items-center gap-1 font-sans text-xs font-bold text-[#0A7985] dark:text-[#11B2BF] hover:underline shrink-0"
            >
              Countries <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
      </div>

      {/* Runtime Info Strip */}
      {analytics?.apiHealth && (
        <div className="p-4 rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] flex flex-wrap items-center justify-between gap-3 font-sans text-xs text-[var(--ab-text)]">
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--ab-heading)]">
            <Cpu className="w-4 h-4 text-[#0A7985] dark:text-[#11B2BF]" />
            BackEnd Runtime Telemetry
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Query Latency: {analytics.apiHealth.queryTimeMs} ms</span>
            <span>Uptime: {analytics.apiHealth.uptimeSeconds}s</span>
            <span>
              Last Updated:{" "}
              {new Date(analytics.apiHealth.timestamp).toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
