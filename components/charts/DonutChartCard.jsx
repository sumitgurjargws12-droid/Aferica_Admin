"use client";

import { useState } from "react";

export function DonutChartCard({
  title,
  subtitle,
  segments = [],
  centerValue,
  centerLabel,
  loading = false,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const total = segments.reduce((sum, s) => sum + (s.value || 0), 0);
  const radius = 56;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;

  return (
    <div className="rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 shadow-xs">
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

      {loading ? (
        <div className="h-44 rounded-xl bg-black/5 dark:bg-white/5 animate-pulse" />
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-40 h-40 shrink-0">
            <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="var(--ab-border)"
                strokeWidth={strokeWidth}
              />
              {total > 0 &&
                segments.map((seg, idx) => {
                  const fraction = (seg.value || 0) / total;
                  const dash = fraction * circumference;
                  const offset = -cumulativeFraction * circumference;
                  cumulativeFraction += fraction;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <circle
                      key={seg.label}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={offset}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="transition-all duration-200 cursor-pointer"
                    />
                  );
                })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="font-heading font-extrabold text-2xl text-[var(--ab-heading)]">
                {centerValue ?? total.toLocaleString()}
              </span>
              {centerLabel && (
                <span className="font-sans text-[11px] font-semibold text-[var(--ab-text)]">
                  {centerLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            {segments.map((seg, idx) => {
              const pct =
                total > 0 ? Math.round(((seg.value || 0) / total) * 100) : 0;
              return (
                <div
                  key={seg.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border transition-colors cursor-default ${
                    hoveredIdx === idx
                      ? "bg-[var(--ab-bg)] border-[#11B2BF]"
                      : "border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2 font-sans text-xs font-semibold text-[var(--ab-heading)]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </span>
                  <span className="font-sans text-xs font-bold text-[var(--ab-text)]">
                    {seg.displayValue || (seg.value || 0).toLocaleString()} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
