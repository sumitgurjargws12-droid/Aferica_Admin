"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../hooks/useAuthContext";
import { useCatalog } from "../../hooks/useCatalogContext";

export function AdminCredentialsForm({ onSuccess = null, onCancel = null }) {
  const { admin, updateProfile } = useAuth();
  const { pushToast } = useCatalog();

  const [adminId, setAdminId] = useState(() => admin?.adminId || "");
  const [name, setName] = useState(() => admin?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanId = adminId.trim();
    if (!cleanId || cleanId.length < 3) {
      setError("Admin ID must be at least 3 characters.");
      return;
    }
    if (!currentPassword) {
      setError("Current password is required.");
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await updateProfile({
        adminId: cleanId,
        name: name.trim() || undefined,
        currentPassword,
        newPassword: newPassword || undefined,
      });
      pushToast({
        title: newPassword ? "Profile & password updated" : "Admin profile updated",
        description: `Credentials saved for ${cleanId} with a refreshed token.`,
        variant: "success",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (err) {
      setError(err?.message || "Failed to update admin details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 font-sans">
      {error && (
        <div className="p-3 rounded-xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 text-xs font-medium text-[#B42318] dark:text-[#FDA29B]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Admin ID *
          </label>
          <input
            type="text"
            required
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Display Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Current Password *
          </label>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A7985] dark:text-[#11B2BF] hover:underline cursor-pointer"
          >
            {showPasswords ? (
              <>
                <EyeOff className="w-3 h-3" /> Hide Passwords
              </>
            ) : (
              <>
                <Eye className="w-3 h-3" /> Show Passwords
              </>
            )}
          </button>
        </div>
        <input
          type={showPasswords ? "text" : "password"}
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Enter current password to confirm changes"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            New Password (Optional)
          </label>
          <input
            type={showPasswords ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 6 characters"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Confirm New Password
          </label>
          <input
            type={showPasswords ? "text" : "password"}
            autoComplete="new-password"
            disabled={!newPassword}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={
              newPassword ? "Re-enter new password" : "Enter new password first"
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] disabled:opacity-50 focus:outline-none focus:border-[#11B2BF]"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--ab-border)]">
        {typeof onCancel === "function" && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border border-[var(--ab-border)] text-sm font-semibold text-[var(--ab-heading)] cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : newPassword
              ? "Save & Change Password"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
