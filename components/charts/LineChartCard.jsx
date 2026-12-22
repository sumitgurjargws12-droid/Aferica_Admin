"use client";

export function LineChartCard({
  title,
  subtitle,
  data = [],
  series = [],
  xKey = "day",
  yMin = 0,
  yMax = 100,
  loading = false,
}) {
  const width = 560;
  const height = 210;
  const padLeft = 38;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const step = Math.max(1, Math.round((yMax - yMin) / 4));
  const yTicks = [yMax, yMax - step, yMax - step * 2, yMax - step * 3, yMin];

  const getX = (idx) => {
    if (data.length <= 1) return padLeft + innerW / 2;
    return padLeft + (idx / (data.length - 1)) * innerW;
  };

  const getY = (val) => {
    const clamped = Math.min(Math.max(val, yMin), yMax);
    const ratio = (clamped - yMin) / (yMax - yMin || 1);
    return padTop + innerH - ratio * innerH;
  };

  return (
    <div className="rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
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

        <div className="flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <span
              key={s.key}
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold text-[var(--ab-text)]"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-52 rounded-xl bg-black/5 dark:bg-white/5 animate-pulse" />
      ) : data.length === 0 ? (
        <div className="h-52 rounded-xl bg-[var(--ab-bg)] border border-dashed border-[var(--ab-border)] flex items-center justify-center text-xs text-[var(--ab-text)]">
          No live telemetry data available yet.
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[440px] h-52"
          >
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="var(--ab-border)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[var(--ab-text)] text-[10px] font-sans"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {data.map((row, idx) => (
              <text
                key={row[xKey] || idx}
                x={getX(idx)}
                y={height - 6}
                textAnchor="middle"
                className="fill-[var(--ab-text)] text-[10px] font-sans"
              >
                {row[xKey]}
              </text>
            ))}

            {series.map((s) => {
              if (data.length === 0) return null;
              const points = data
                .map((row, idx) => `${getX(idx)},${getY(Number(row[s.key] ?? yMin))}`)
                .join(" ");

              return (
                <g key={s.key}>
                  <polyline
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                  {data.map((row, idx) => (
                    <circle
                      key={idx}
                      cx={getX(idx)}
                      cy={getY(Number(row[s.key] ?? yMin))}
                      r="3.5"
                      fill={s.color}
                    >
                      <title>{`${s.label} (${row[xKey]}): ${row[s.key]}%`}</title>
                    </circle>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
