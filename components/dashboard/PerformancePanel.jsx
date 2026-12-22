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

const DEFAULT_TREND = [
  { day: "Day 1", availability: 98.4, speed: 93.2, mobile: 88.5, security: 83.0 },
  { day: "Day 2", availability: 98.6, speed: 94.0, mobile: 89.2, security: 82.8 },
  { day: "Day 3", availability: 98.9, speed: 94.3, mobile: 88.7, security: 82.4 },
  { day: "Day 4", availability: 99.3, speed: 94.8, mobile: 89.5, security: 82.0 },
  { day: "Day 5", availability: 99.7, speed: 95.1, mobile: 89.8, security: 81.6 },
  { day: "Day 6", availability: 98.8, speed: 93.1, mobile: 88.0, security: 81.2 },
  { day: "Day 7", availability: 99.9, speed: 95.0, mobile: 90.1, security: 82.5 },
];

export function PerformancePanel() {
  const { countries, providers, stats, pushToast } = useCatalog();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await analyticsService.getOverview();
      setAnalytics(data);
    } catch {
      // Fall back gracefully to catalog context if analytics endpoint is unavailable
      setAnalytics(null);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    analyticsService
      .getOverview()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch(() => {
        if (active) setAnalytics(null);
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
  const sys = analytics?.systemPerformance || {
    availability: 99.9,
    transactionSpeed: 95,
    mobileResponsiveness: 98,
    securityEncryption: 100,
    systemStability: 99.8,
    overall: 98.7,
    weeklyTrend: DEFAULT_TREND,
  };

  const platformSegments = useMemo(() => {
    const both = analytics?.totals?.bothPlatformGames ?? totals.totalGames ?? 0;
    const mobOnly = analytics?.totals?.mobileOnlyGames ?? 0;
    const deskOnly = analytics?.totals?.desktopOnlyGames ?? 0;
    return [
      { label: "Mobile + Desktop", value: both, color: "#11B2BF" },
      { label: "Mobile Only", value: mobOnly, color: "#E7A92B" },
      { label: "Desktop Only", value: deskOnly, color: "#2E6ED7" },
    ];
  }, [analytics, totals.totalGames]);

  const performanceOverviewSegments = [
    {
      label: "Availability",
      value: sys.availability,
      displayValue: `${sys.availability}%`,
      color: "#1D9D69",
    },
    {
      label: "Transaction Speed",
      value: sys.transactionSpeed,
      displayValue: `${sys.transactionSpeed}%`,
      color: "#2E6ED7",
    },
    {
      label: "Mobile Coverage",
      value: sys.mobileResponsiveness,
      displayValue: `${sys.mobileResponsiveness}%`,
      color: "#6D4AC3",
    },
    {
      label: "Security",
      value: sys.securityEncryption,
      displayValue: `${sys.securityEncryption}%`,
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

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Availability"
          value={`${sys.availability}%`}
          subtext="Target: 99.5%+"
          icon={Activity}
          accent="green"
          loading={loading}
        />
        <StatCard
          label="Transaction Speed"
          value={`${sys.transactionSpeed}%`}
          subtext="Target: 90%+ · Real-time processing"
          icon={Zap}
          accent="blue"
          loading={loading}
        />
        <StatCard
          label="Mobile Support"
          value={`${sys.mobileResponsiveness}%`}
          subtext={`${(analytics?.totals?.mobileGames ?? totals.totalGames ?? 0).toLocaleString()} mobile-ready games`}
          icon={Smartphone}
          accent="teal"
          loading={loading}
        />
        <StatCard
          label="Security & Stability"
          value={`${sys.systemStability}%`}
          subtext={`Encryption ${sys.securityEncryption}% · ${analytics?.totals?.gamesWithLinks ?? 0} games with direct links`}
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
            subtitle="Availability, transaction speed, mobile readiness, and security trends."
            data={sys.weeklyTrend || DEFAULT_TREND}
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
            subtitle="Composite SLA health score across core metrics."
            segments={performanceOverviewSegments}
            centerValue={`${sys.overall}%`}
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
