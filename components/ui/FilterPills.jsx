"use client";

export function FilterPills({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((option) => {
        const key = typeof option === "string" ? option : option.value;
        const label = typeof option === "string" ? option : option.label;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              active
                ? "bg-[#071F29] text-white dark:bg-[#E7A92B] dark:text-[#071F29]"
                : "bg-[var(--ab-surface)] text-[var(--ab-text)] border border-[var(--ab-border)] hover:border-[#11B2BF]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
