"use client";

import { useState } from "react";
import { LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuthContext";
import { Badge } from "../ui/Badge";
import { AdminCredentialsForm } from "./AdminCredentialsForm";

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

export function AdminProfileManager() {
  const { admin, refreshProfile, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  const handleCheckProfile = async () => {
    setChecking(true);
    try {
      await refreshProfile();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Current Admin Session Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 h-fit shadow-[0_12px_32px_-16px_rgba(7,31,41,0.35)]">
        <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#11B2BF]/12 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#071F29] text-[#E7A92B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading font-bold text-base text-[var(--ab-heading)] truncate">
                {admin?.name || "Admin"}
              </h2>
              <p className="font-mono text-xs text-[#0A7985] dark:text-[#11B2BF] truncate">
                {admin?.adminId}
              </p>
            </div>
          </div>
          <Badge variant="gold">{admin?.role || "admin"}</Badge>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[var(--ab-border)] text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ab-text)]">Last Login</span>
            <span className="font-semibold text-[var(--ab-heading)]">
              {formatDateTime(admin?.lastLoginAt)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ab-text)]">Registered</span>
            <span className="font-semibold text-[var(--ab-heading)]">
              {formatDateTime(admin?.createdAt)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheckProfile}
          disabled={checking}
          className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
          {checking ? "Checking Profile..." : "Refresh Admin Profile"}
        </button>

        <button
          type="button"
          onClick={logout}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#C73A32]/40 text-[#C73A32] hover:bg-[#C73A32] hover:text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out of Admin Session
        </button>
      </div>

      {/* Right: Edit Admin ID & Password Form */}
      <div className="lg:col-span-2 rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] p-6 space-y-5 shadow-[0_12px_32px_-16px_rgba(7,31,41,0.35)]">
        <div className="space-y-1">
          <h2 className="font-heading font-bold text-lg text-[var(--ab-heading)]">
            Edit Admin ID & Password
          </h2>
          <p className="font-sans text-xs text-[var(--ab-text)]">
            Admin ID, display name, aur password update karo.
          </p>
        </div>

        <AdminCredentialsForm key={admin?.adminId || "admin-form"} />
      </div>
    </div>
  );
}
