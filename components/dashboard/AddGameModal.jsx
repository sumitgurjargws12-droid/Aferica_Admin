"use client";

import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";

export function AddGameModal({
  open,
  onClose,
  onSubmit,
  countries = [],
  providers = [],
  defaultCountryId = "",
  defaultProviderId = "",
  initialData = null,
}) {
  const isEdit = Boolean(initialData);
  const [name, setName] = useState(initialData?.name || "");
  const [countryId, setCountryId] = useState(
    initialData?.countryId || defaultCountryId || (countries[0]?.countryId ?? "")
  );
  const [providerId, setProviderId] = useState(
    initialData?.providerId || defaultProviderId || ""
  );
  const [gameId, setGameId] = useState(initialData?.gameId || "");
  const [link, setLink] = useState(initialData?.link || "");
  const [mobile, setMobile] = useState(initialData?.mobile ?? true);
  const [desktop, setDesktop] = useState(initialData?.desktop ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const activeCountryId =
    countryId || defaultCountryId || (countries[0]?.countryId ?? "");

  const availableProviders = useMemo(() => {
    if (!activeCountryId) return providers;
    return providers.filter((p) => p.countryId === activeCountryId);
  }, [providers, activeCountryId]);

  const activeProviderId = useMemo(() => {
    if (
      providerId &&
      availableProviders.some((p) => p.providerId === providerId)
    ) {
      return providerId;
    }
    if (
      defaultProviderId &&
      availableProviders.some((p) => p.providerId === defaultProviderId)
    ) {
      return defaultProviderId;
    }
    return availableProviders[0]?.providerId ?? "";
  }, [providerId, defaultProviderId, availableProviders]);

  const handleClose = () => {
    if (submitting) return;
    setFormError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !activeCountryId || !activeProviderId) {
      setFormError(
        "Game name, Country ID, and Provider ID are all required."
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        countryId: activeCountryId,
        providerId: activeProviderId,
        gameId: gameId.trim() || undefined,
        link: link.trim(),
        mobile,
        desktop,
      });
      if (!isEdit) {
        setName("");
        setGameId("");
        setLink("");
        setMobile(true);
        setDesktop(true);
      }
      onClose();
    } catch (err) {
      setFormError(err?.message || "Failed to save game.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEdit ? `Edit Game · #${initialData.gameId}` : "Add Game"}
      subtitle="Declare both Country ID and Provider ID so the game is linked accurately."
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
            1. Select Country (Country ID) *
          </label>
          <select
            required
            value={activeCountryId}
            onChange={(e) => {
              setCountryId(e.target.value);
              setProviderId("");
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          >
            <option value="" disabled>
              Select country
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
            2. Select Provider (Provider ID) *
          </label>
          <select
            required
            value={activeProviderId}
            onChange={(e) => setProviderId(e.target.value)}
            disabled={availableProviders.length === 0}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] disabled:opacity-50 focus:outline-none focus:border-[#11B2BF]"
          >
            {availableProviders.length === 0 ? (
              <option value="">
                No providers registered for {activeCountryId} yet
              </option>
            ) : (
              availableProviders.map((p) => (
                <option key={p.providerId} value={p.providerId}>
                  {p.name} · {p.providerId} ({p.gameCount ?? 0} games)
                </option>
              ))
            )}
          </select>
          {activeCountryId && activeProviderId && (
            <div className="font-mono text-[11px] text-[#0A7985] dark:text-[#11B2BF]">
              Linking: {activeCountryId} → {activeProviderId}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Game Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Safari Gold Megaways"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Game ID (optional)
          </label>
          <input
            type="text"
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            placeholder="Auto-generated if left blank"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm font-mono text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Game Link / URL (optional)
          </label>
          <input
            type="text"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://play.africasbet.com/game/..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
        </div>

        <div className="flex items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ab-heading)] cursor-pointer">
            <input
              type="checkbox"
              checked={mobile}
              onChange={(e) => setMobile(e.target.checked)}
              className="w-4 h-4 accent-[#0A7985]"
            />
            Mobile supported
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ab-heading)] cursor-pointer">
            <input
              type="checkbox"
              checked={desktop}
              onChange={(e) => setDesktop(e.target.checked)}
              className="w-4 h-4 accent-[#0A7985]"
            />
            Desktop supported
          </label>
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
            disabled={submitting || availableProviders.length === 0}
            className="px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {submitting
              ? isEdit
                ? "Saving..."
                : "Adding..."
              : isEdit
                ? "Save Changes"
                : "Add Game"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
