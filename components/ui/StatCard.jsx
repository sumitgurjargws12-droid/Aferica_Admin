"use client";

const ACCENT_STYLES = {
  teal: {
    iconWrap:
      "bg-[#E5F4F6] text-[#0A7985] ring-1 ring-[#11B2BF]/25 dark:bg-[#11B2BF]/15 dark:text-[#11B2BF]",
    value: "text-[#092934] dark:text-white",
    glow: "from-[#11B2BF]/18 via-transparent to-transparent",
  },
  gold: {
    iconWrap:
      "bg-[#FEF6E4] text-[#B57B0D] ring-1 ring-[#E7A92B]/30 dark:bg-[#E7A92B]/15 dark:text-[#E7A92B]",
    value: "text-[#092934] dark:text-[#E7A92B]",
    glow: "from-[#E7A92B]/18 via-transparent to-transparent",
  },
  green: {
    iconWrap:
      "bg-[#E7F6EF] text-[#1D9D69] ring-1 ring-[#1D9D69]/25 dark:bg-[#1D9D69]/15 dark:text-[#4ED298]",
    value: "text-[#092934] dark:text-white",
    glow: "from-[#1D9D69]/16 via-transparent to-transparent",
  },
  blue: {
    iconWrap:
      "bg-[#EAF1FC] text-[#2E6ED7] ring-1 ring-[#2E6ED7]/25 dark:bg-[#2E6ED7]/15 dark:text-[#6CA0FF]",
    value: "text-[#092934] dark:text-white",
    glow: "from-[#2E6ED7]/16 via-transparent to-transparent",
  },
};

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = "teal",
  loading = false,
}) {
  const style = ACCENT_STYLES[accent] || ACCENT_STYLES.teal;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] hover:border-[#11B2BF]/40 p-5 sm:p-6 shadow-[0_8px_24px_-14px_rgba(7,31,41,0.22)] hover:shadow-[0_14px_30px_-14px_rgba(17,178,191,0.24)] hover:-translate-y-0.5 transition-all">
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${style.glow} opacity-60`}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ab-text)]">
            {label}
          </p>
          {loading ? (
            <div className="h-9 w-24 rounded-lg bg-black/10 dark:bg-white/10 animate-pulse" />
          ) : (
            <div
              className={`font-heading font-extrabold text-3xl sm:text-4xl tracking-tight ${style.value}`}
            >
              {value}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${style.iconWrap}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtext && (
        <p className="relative mt-3.5 pt-3 border-t border-[var(--ab-border)] font-sans text-xs text-[var(--ab-text)]">
          {subtext}
        </p>
      )}
    </div>
  );
}
