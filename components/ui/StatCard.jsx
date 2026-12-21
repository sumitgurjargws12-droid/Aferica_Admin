"use client";

const ACCENT_STYLES = {
  teal: {
    iconWrap: "bg-[#E5F4F6] text-[#0A7985] dark:bg-[#11B2BF]/15 dark:text-[#11B2BF]",
    value: "text-[#092934] dark:text-white",
  },
  gold: {
    iconWrap: "bg-[#FEF6E4] text-[#B57B0D] dark:bg-[#E7A92B]/15 dark:text-[#E7A92B]",
    value: "text-[#092934] dark:text-[#E7A92B]",
  },
  green: {
    iconWrap: "bg-[#E7F6EF] text-[#1D9D69] dark:bg-[#1D9D69]/15 dark:text-[#4ED298]",
    value: "text-[#092934] dark:text-white",
  },
  blue: {
    iconWrap: "bg-[#EAF1FC] text-[#2E6ED7] dark:bg-[#2E6ED7]/15 dark:text-[#6CA0FF]",
    value: "text-[#092934] dark:text-white",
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
    <div className="rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[var(--ab-text)]">
            {label}
          </p>
          {loading ? (
            <div className="h-9 w-24 rounded-lg bg-black/10 dark:bg-white/10 animate-pulse" />
          ) : (
            <div className={`font-heading font-extrabold text-3xl sm:text-4xl tracking-tight ${style.value}`}>
              {value}
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${style.iconWrap}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtext && (
        <p className="mt-3 pt-3 border-t border-[var(--ab-border)] font-sans text-xs text-[var(--ab-text)]">
          {subtext}
        </p>
      )}
    </div>
  );
}
