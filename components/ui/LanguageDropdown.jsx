"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguageContext";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "fr", label: "Français", short: "FR" },
];

export function LanguageDropdown({ darkSurface = false }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const current = LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  return (
    <div ref={rootRef} className="relative" data-no-translate="true">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={
          lang === "fr" ? "Changer la langue (Français)" : "Select language (English)"
        }
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
          darkSurface
            ? "bg-white/5 border-white/15 text-white hover:border-[#11B2BF]"
            : "bg-[var(--ab-bg)] border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF]"
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#11B2BF]" />
        <span className="hidden sm:inline">{current.label}</span>
        <span className="sm:hidden">{current.short}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        role="listbox"
        aria-label="Language options"
        className={`absolute right-0 mt-2 w-40 sm:w-44 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--ab-border)] bg-[var(--ab-surface)]/95 p-1.5 shadow-xl backdrop-blur-xl z-50 origin-top-right transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-1.5 pointer-events-none"
        }`}
      >
        {LANGUAGES.map((option) => {
          const active = option.code === lang;
          return (
            <button
              key={option.code}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => {
                setLang(option.code);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer ${
                active
                  ? "bg-[#E5F4F6] text-[#0A7985] dark:bg-[#11B2BF]/15 dark:text-[#11B2BF]"
                  : "text-[var(--ab-heading)] hover:bg-[var(--ab-bg)]"
              }`}
            >
              <span>{option.label}</span>
              <span className="flex items-center gap-1 font-mono text-[10px] opacity-80">
                {option.short}
                {active && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
