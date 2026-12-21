"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const VARIANT_META = {
  success: {
    icon: CheckCircle2,
    classes:
      "border-[#1D9D69]/40 bg-[#E7F6EF] text-[#0F5A3B] dark:bg-[#0B2A36] dark:text-[#4ED298]",
  },
  error: {
    icon: AlertCircle,
    classes:
      "border-[#C73A32]/40 bg-[#FCECEC] text-[#8A1C16] dark:bg-[#0B2A36] dark:text-[#FDA29B]",
  },
  info: {
    icon: Info,
    classes:
      "border-[#11B2BF]/40 bg-[#E5F4F6] text-[#092934] dark:bg-[#0B2A36] dark:text-[#11B2BF]",
  },
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const meta = VARIANT_META[toast.variant] || VARIANT_META.info;
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-xl flex items-start gap-3 ${meta.classes}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-heading font-bold text-xs">{toast.title}</div>
              {toast.description && (
                <div className="mt-0.5 font-sans text-xs opacity-90">
                  {toast.description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
