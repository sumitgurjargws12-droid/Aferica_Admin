"use client";

import { useState } from "react";

export function BarChartCard({
  title,
  subtitle,
  items = [],
  valueSuffix = "",
  barColor = "from-[#0A7985] to-[#11B2BF]",
  action = null,
  loading = false,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(1, ...items.map((item) => item.value || 0));

  return (
    <div className="rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-heading font-bold text-lg text-[var(--ab-heading)]">
            {title}
          </h3>
          {subtitle && (
            <p className="font-sans text-xs text-[var(--ab-text)] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-8 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-10 text-center font-sans text-xs text-[var(--ab-text)]">
          No chart data available yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const pct = Math.max(
              3,
              Math.round(((item.value || 0) / maxVal) * 100)
            );
            const active = hoveredIdx === idx;
            return (
              <div
                key={item.key || item.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between gap-3 text-xs font-sans">
                  <span className="font-semibold text-[var(--ab-heading)] truncate flex items-center gap-2">
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-md bg-[#E5F4F6] dark:bg-[#071F29] font-mono text-[10px] font-bold text-[#0A7985] dark:text-[#11B2BF]">
                        {item.badge}
                      </span>
                    )}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-bold text-[var(--ab-heading)] shrink-0">
                    {(item.value || 0).toLocaleString()}
                    {valueSuffix}
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-[var(--ab-bg)] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-300 ${
                      active ? "brightness-110" : ""
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
