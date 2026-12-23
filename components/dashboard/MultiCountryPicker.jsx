"use client";

import { useMemo, useState } from "react";
import { Badge } from "../ui/Badge";

export function MultiCountryPicker({
  label = "Authorized Countries *",
  countries = [],
  selectedIds = [],
  onChange,
  helperText = "",
}) {
  const [search, setSearch] = useState("");

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const visibleCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.code || "").toLowerCase().includes(q) ||
        (c.countryId || "").toLowerCase().includes(q)
    );
  }, [countries, search]);

  const toggleCountry = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };

  const allSelected =
    countries.length > 0 && selectedIds.length === countries.length;

  return (
    <div className="p-3.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            {label}
          </label>
          <Badge variant={selectedIds.length > 0 ? "teal" : "neutral"}>
            {allSelected
              ? `All ${countries.length} selected`
              : `${selectedIds.length} selected`}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange(countries.map((c) => c.countryId))}
            className="px-2.5 py-1 rounded-lg bg-[#E5F4F6] dark:bg-[#0B2A36] border border-[#11B2BF]/40 text-[11px] font-bold text-[#0A7985] dark:text-[#11B2BF] hover:border-[#11B2BF] cursor-pointer"
          >
            Select All ({countries.length})
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="px-2.5 py-1 rounded-lg border border-[var(--ab-border)] text-[11px] font-semibold text-[var(--ab-text)] hover:text-[var(--ab-heading)] cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {helperText && (
        <p className="text-[11px] text-[var(--ab-text)]">{helperText}</p>
      )}

      {countries.length > 6 && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search country name, code, or ID..."
          className="w-full px-3 py-1.5 rounded-lg bg-[var(--ab-surface)] border border-[var(--ab-border)] text-xs text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
        />
      )}

      <div className="max-h-36 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
        {visibleCountries.map((c) => {
          const checked = selectedSet.has(c.countryId);
          return (
            <label
              key={c.countryId}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                checked
                  ? "border-[#11B2BF] bg-[#E5F4F6]/70 dark:bg-[#0E3645] text-[var(--ab-heading)]"
                  : "border-[var(--ab-border)] bg-[var(--ab-surface)] text-[var(--ab-text)] hover:border-[#11B2BF]/50"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleCountry(c.countryId)}
                className="w-3.5 h-3.5 accent-[#11B2BF] shrink-0 cursor-pointer"
              />
              <span className="font-semibold text-[var(--ab-heading)] truncate flex-1">
                {c.name}
              </span>
              <span className="font-mono text-[10px] text-[var(--ab-text)] shrink-0">
                {c.code} · {c.countryId}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
