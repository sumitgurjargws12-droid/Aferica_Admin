"use client";

import { useState } from "react";
import { PROVIDER_GROUPS } from "@/config/api.config";
import { Modal } from "@/components/ui/Modal";

export function AddProviderModal({
  open,
  onClose,
  onSubmit,
  countries = [],
  defaultCountryId = "",
  initialData = null,
}) {
  const isEdit = Boolean(initialData);
  const [name, setName] = useState(initialData?.name || "");
  const [countryId, setCountryId] = useState(
    initialData?.countryId || defaultCountryId || (countries[0]?.countryId ?? "")
  );
  const [code, setCode] = useState(initialData?.code || "");
  const [group, setGroup] = useState(initialData?.group || "");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const selectedCountryId =
    countryId || defaultCountryId || (countries[0]?.countryId ?? "");

  const handleClose = () => {
    if (submitting) return;
    setFormError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = name.trim();
    if (!trimmedName || !selectedCountryId) {
      setFormError("Provider name and Country ID are required.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        countryId: selectedCountryId,
        code: code.trim().toUpperCase() || undefined,
        group: group || undefined,
      });
      if (!isEdit) {
        setName("");
        setCode("");
        setGroup("");
      }
      onClose();
    } catch (err) {
      setFormError(err?.message || "Failed to save provider.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        isEdit ? `Edit Provider · ${initialData.providerId}` : "Add Game Provider"
      }
      subtitle={
        isEdit
          ? "Update provider name, badge code, or assigned country."
          : "Select a country ID; a unique Provider ID will be generated automatically."
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        {formError && (
          <div className="p-3 rounded-xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 text-xs font-medium text-[#B42318] dark:text-[#FDA29B]">
            {formError}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Country (Country ID) *
          </label>
          <select
            required
            value={selectedCountryId}
            onChange={(e) => setCountryId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          >
            <option value="" disabled>
              Select a country
            </option>
            {countries.map((c) => (
              <option key={c.countryId} value={c.countryId}>
                {c.name} ({c.code}) · {c.countryId}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Provider Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Thunderkick"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Badge Code (optional)
            </label>
            <input
              type="text"
              maxLength={3}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Auto (e.g. TH)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm uppercase text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Group (optional)
            </label>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            >
              <option value="">Auto from name</option>
              {PROVIDER_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border border-[var(--ab-border)] text-xs font-semibold text-[var(--ab-heading)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {submitting
              ? isEdit
                ? "Saving..."
                : "Adding..."
              : isEdit
                ? "Save Changes"
                : "Add Provider"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
