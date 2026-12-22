"use client";

import { useState } from "react";
import { KeyRound, RefreshCw, ShieldCheck } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Badge } from "../ui/Badge";
import { useAuth } from "../../hooks/useAuthContext";
import { AdminCredentialsForm } from "./AdminCredentialsForm";

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

export function EditAdminModal({ open, onClose, syncing = false }) {
  const { admin, refreshProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshProfile = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Admin Profile & Password"
      subtitle="View admin details from MongoDB and update your ID or password."
      maxWidth="max-w-xl"
    >
      <div className="space-y-5 font-sans">
        {/* Admin Profile Summary Card */}
        <div className="p-4 rounded-2xl bg-[var(--ab-bg)] border border-[var(--ab-border)] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#071F29] text-[#E7A92B] flex items-center justify-center font-heading font-extrabold text-sm shrink-0">
                {(admin?.name || admin?.adminId || "A").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-sm text-[var(--ab-heading)] truncate">
                    {admin?.name || "Admin"}
                  </span>
                  <Badge variant="gold">{admin?.role || "admin"}</Badge>
                </div>
                <div className="font-mono text-xs text-[#0A7985] dark:text-[#11B2BF] truncate">
                  ID: {admin?.adminId || "—"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefreshProfile}
              disabled={refreshing || syncing}
              title="Check latest admin profile"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--ab-border)] text-[11px] font-semibold text-[var(--ab-heading)] hover:border-[#11B2BF] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3 h-3 ${refreshing || syncing ? "animate-spin" : ""}`}
              />
              Check Profile
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2.5 border-t border-[var(--ab-border)] text-[11px]">
            <div>
              <span className="block text-[var(--ab-text)]">Status</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#1D9D69]">
                <ShieldCheck className="w-3 h-3" />{" "}
                {admin?.isActive === false ? "Inactive" : "Active"}
              </span>
            </div>
            <div>
              <span className="block text-[var(--ab-text)]">Last Login</span>
              <span className="font-semibold text-[var(--ab-heading)]">
                {formatDateTime(admin?.lastLoginAt)}
              </span>
            </div>
            <div>
              <span className="block text-[var(--ab-text)]">Registered</span>
              <span className="font-semibold text-[var(--ab-heading)]">
                {formatDateTime(admin?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Change Password / Edit Credentials Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A7985] dark:text-[#11B2BF]">
            <KeyRound className="w-3.5 h-3.5" /> Change Password & Edit Details
          </div>
          <AdminCredentialsForm onSuccess={onClose} onCancel={onClose} />
        </div>
      </div>
    </Modal>
  );
}
