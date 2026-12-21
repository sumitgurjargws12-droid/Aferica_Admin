"use client";

const VARIANT_CLASSES = {
  neutral:
    "bg-[#E8F3F5] text-[#092934] border-[#DCE8EA] dark:bg-white/10 dark:text-[#DCE8EA] dark:border-white/10",
  teal:
    "bg-[#E5F4F6] text-[#0A7985] border-[#11B2BF]/30 dark:bg-[#11B2BF]/15 dark:text-[#11B2BF] dark:border-[#11B2BF]/30",
  gold:
    "bg-[#FEF6E4] text-[#9A6700] border-[#E7A92B]/40 dark:bg-[#E7A92B]/15 dark:text-[#E7A92B] dark:border-[#E7A92B]/30",
  green:
    "bg-[#E7F6EF] text-[#157A4F] border-[#1D9D69]/30 dark:bg-[#1D9D69]/15 dark:text-[#4ED298] dark:border-[#1D9D69]/30",
  danger:
    "bg-[#FCECEC] text-[#B42318] border-[#F04438]/30 dark:bg-[#F04438]/15 dark:text-[#FDA29B] dark:border-[#F04438]/30",
};

export function Badge({ children, variant = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
