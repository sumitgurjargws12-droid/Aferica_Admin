"use client";

import { Search, X } from "lucide-react";

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Search",
  className = "",
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-4 h-4 text-[var(--ab-text)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] font-sans text-sm text-[var(--ab-heading)] placeholder:text-[var(--ab-text)]/60 focus:outline-none focus:border-[#11B2BF] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--ab-text)] hover:text-[var(--ab-heading)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
