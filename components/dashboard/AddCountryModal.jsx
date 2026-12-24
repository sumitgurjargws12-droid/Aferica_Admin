"use client";

import { useEffect, useState } from "react";
import { countriesService } from "../../services/countriesService";
import { Modal } from "../ui/Modal";
import { CountryFlag } from "../ui/CountryFlag";
import { detectCountryInfo, formatCountryName } from "../../utils/countryRegion";

function buildInitialForm(initialData) {
  if (!initialData) {
    return {
      name: "",
      countryId: "",
      region: "",
      currency: "",
      languages: "English",
      summary: "",
    };
  }
  return {
    name: initialData.name || "",
    countryId: initialData.countryId || "",
    region: initialData.region || "",
    currency: initialData.currency || "",
    languages: initialData.languages || "English",
    summary: initialData.summary || "",
  };
}

export function AddCountryModal({
  open,
  onClose,
  onSubmit,
  initialData = null,
}) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(() => buildInitialForm(initialData));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flagLookup, setFlagLookup] = useState({ query: "", data: null });
  const [regionTouched, setRegionTouched] = useState(Boolean(initialData?.region));

  const trimmedName = form.name.trim();
  const localMatch =
    trimmedName.length >= 2
      ? detectCountryInfo(trimmedName, initialData?.code || "")
      : null;
  const resolvedFlag =
    trimmedName.length >= 2 && flagLookup.query === trimmedName.toLowerCase()
      ? {
          ...localMatch,
          ...flagLookup.data,
          region: flagLookup.data?.region || localMatch?.region || "",
        }
      : localMatch
        ? localMatch
        : isEdit && initialData?.flagUrl
          ? {
              code: initialData.code,
              flagUrl: initialData.flagUrl,
              region: initialData.region || "",
            }
          : null;

  useEffect(() => {
    if (!open || trimmedName.length < 2) return undefined;
    let active = true;
    const queryKey = trimmedName.toLowerCase();
    const timer = setTimeout(async () => {
      try {
        const data = await countriesService.resolveFlag(
          trimmedName,
          initialData?.code || ""
        );
        if (active) {
          setFlagLookup({ query: queryKey, data });
          if (data?.region && !regionTouched && !isEdit) {
            setForm((prev) => ({ ...prev, region: data.region }));
          }
        }
      } catch {
        if (active) {
          setFlagLookup({ query: queryKey, data: null });
        }
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, trimmedName, initialData?.code, regionTouched, isEdit]);

  const updateField = (key, value) => {
    if (key === "region") {
      setRegionTouched(Boolean(String(value || "").trim()));
      setForm((prev) => ({ ...prev, region: value }));
      return;
    }
    if (key === "name" && !isEdit && !regionTouched) {
      const detected = detectCountryInfo(value, initialData?.code || "");
      setForm((prev) => ({
        ...prev,
        name: value,
        region: detected?.region || "",
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleClose = () => {
    if (submitting) return;
    setFormError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const name = formatCountryName(form.name);
    if (!name) {
      setFormError("Country name is required.");
      return;
    }

    const fallbackInfo = detectCountryInfo(name, initialData?.code || "");
    const resolvedRegion = form.region.trim() || fallbackInfo?.region || undefined;

    setSubmitting(true);
    try {
      await onSubmit({
        name,
        ...(isEdit
          ? {}
          : {
              countryId: form.countryId.trim().toUpperCase() || undefined,
            }),
        region: resolvedRegion,
        currency: form.currency.trim() || undefined,
        languages: form.languages.trim() || undefined,
        summary: form.summary.trim() || undefined,
      });
      if (!isEdit) {
        setForm(buildInitialForm(null));
        setRegionTouched(false);
      }
      onClose();
    } catch (err) {
      setFormError(err?.message || "Failed to save country.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEdit ? `Edit Country · ${initialData.countryId}` : "Add Country"}
      subtitle={
        isEdit
          ? "Update country details."
          : "A unique Country ID and code will be generated automatically."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        {formError && (
          <div className="p-3 rounded-xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 text-xs font-medium text-[#B42318] dark:text-[#FDA29B]">
            {formError}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Country Name *
            </label>
            {resolvedFlag && (
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#E5F4F6] dark:bg-[#0B2D38] text-[#0A7985] dark:text-[#11B2BF]">
                Flag: {resolvedFlag.code}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] shrink-0 flex items-center justify-center">
              <CountryFlag
                flagUrl={resolvedFlag?.flagUrl}
                name={form.name}
                code={resolvedFlag?.code || initialData?.code}
                size="md"
              />
            </div>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              onBlur={() => {
                const formatted = formatCountryName(form.name);
                if (formatted && formatted !== form.name) {
                  updateField("name", formatted);
                }
              }}
              placeholder="e.g. India, Kenya, Nigeria"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Unique Country ID
            </label>
            <input
              type="text"
              disabled={isEdit}
              value={form.countryId}
              onChange={(e) =>
                updateField("countryId", e.target.value.toUpperCase())
              }
              placeholder="Auto (e.g. CNT-0018)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm font-mono uppercase text-[var(--ab-heading)] disabled:opacity-60 focus:outline-none focus:border-[#11B2BF]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-[var(--ab-heading)]">
                Region
              </label>
              {resolvedFlag?.region && !regionTouched && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E5F4F6] dark:bg-[#0B2D38] text-[#0A7985] dark:text-[#11B2BF]">
                  Auto: {resolvedFlag.region}
                </span>
              )}
            </div>
            <input
              type="text"
              value={form.region}
              onChange={(e) => updateField("region", e.target.value)}
              placeholder="Auto-detected (e.g. Southern Africa)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Currency
            </label>
            <input
              type="text"
              value={form.currency}
              onChange={(e) => updateField("currency", e.target.value)}
              placeholder="KES (Kenyan Shilling)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Languages
            </label>
            <input
              type="text"
              value={form.languages}
              onChange={(e) => updateField("languages", e.target.value)}
              placeholder="Swahili · English"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ab-heading)]">
            Summary
          </label>
          <textarea
            rows={2}
            value={form.summary}
            onChange={(e) => updateField("summary", e.target.value)}
            placeholder="Explore popular sports and follow the action..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          />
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
                : "Add Country"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
