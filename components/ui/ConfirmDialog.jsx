"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm delete",
  description,
  confirmLabel = "Delete",
  loading = false,
  extraContent = null,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FCECEC] dark:bg-[#F04438]/15 text-[#B42318] dark:text-[#FDA29B] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="font-sans text-sm text-[var(--ab-text)] leading-relaxed">
            {description}
          </p>
        </div>

        {extraContent}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-[var(--ab-border)] font-sans text-xs font-semibold text-[var(--ab-heading)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#C73A32] hover:bg-[#b12f28] text-white font-sans text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
          >
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
