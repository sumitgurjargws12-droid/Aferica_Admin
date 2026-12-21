"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, FileSpreadsheet, Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { MAX_UPLOAD_MB } from "@/config/api.config";
import { parseBulkFile, parseBulkText } from "@/utils/bulkFileParser";

const ACCEPT_EXTENSIONS = ".pdf,.xlsx,.xls,.csv,.html,.htm,.json,.txt";

const MODE_META = {
  countries: {
    title: "Bulk Import Countries",
    subtitle: `Upload PDF, Excel (.xlsx/.xls), CSV, HTML, or JSON (Max ${MAX_UPLOAD_MB} MB accepted), or paste names below.`,
    placeholder: "Kenya, East Africa\nMorocco, North Africa\nRwanda, East Africa",
    accept: ACCEPT_EXTENSIONS,
  },
  providers: {
    title: "Bulk Import Providers",
    subtitle: `Phase 1: Select Country ID. Phase 2: Upload PDF, Excel, CSV, or HTML (Max ${MAX_UPLOAD_MB} MB accepted) — unique Provider IDs auto-generate.`,
    placeholder: "PragmaticPlay\nEvolution Gaming\nNetEnt\nPlay'n GO",
    accept: ACCEPT_EXTENSIONS,
  },
  games: {
    title: "Bulk Import Games",
    subtitle: `Select Country ID & Provider (or auto-match Provider column). Upload PDF, Excel, CSV, or HTML (Max ${MAX_UPLOAD_MB} MB accepted).`,
    placeholder: "Safari Gold Megaways, 99001, https://play.example.com/safari\nLagos Spin",
    accept: ACCEPT_EXTENSIONS,
  },
};

export function BulkImportModal({
  open,
  onClose,
  mode,
  countries = [],
  providers = [],
  defaultCountryId = "",
  defaultProviderId = "",
  onSubmit,
}) {
  const meta = MODE_META[mode] || MODE_META.countries;

  const [countryId, setCountryId] = useState(
    defaultCountryId || (countries[0]?.countryId ?? "")
  );
  const [providerId, setProviderId] = useState(defaultProviderId || "__auto__");
  const [textInput, setTextInput] = useState("");
  const [fileRows, setFileRows] = useState(null);
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const activeCountryId =
    countryId || defaultCountryId || (countries[0]?.countryId ?? "");

  const countryProviders = useMemo(() => {
    if (!activeCountryId) return providers;
    return providers.filter((p) => p.countryId === activeCountryId);
  }, [providers, activeCountryId]);

  const activeProviderId = useMemo(() => {
    if (providerId === "__auto__") return "__auto__";
    if (
      providerId &&
      countryProviders.some((p) => p.providerId === providerId)
    ) {
      return providerId;
    }
    return "__auto__";
  }, [providerId, countryProviders]);

  const parsedResult = useMemo(() => {
    if (fileRows) return { items: fileRows, error: "" };
    if (!textInput.trim()) return { items: [], error: "" };
    try {
      return { items: parseBulkText(textInput, mode), error: "" };
    } catch (err) {
      return { items: [], error: err?.message || "Could not parse text." };
    }
  }, [fileRows, textInput, mode]);

  const rows = parsedResult.items;
  const activeError = parseError || parsedResult.error;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError("");
    setResult(null);
    try {
      const items = await parseBulkFile(file, mode);
      if (items.length === 0) {
        setParseError("No valid rows found in the uploaded file.");
        setFileRows(null);
        setFileName("");
      } else {
        setFileRows(items);
        setFileName(file.name);
        setTextInput("");
      }
    } catch (err) {
      setParseError(err?.message || "Failed to read uploaded file.");
      setFileRows(null);
      setFileName("");
    }
  };

  const handleClearFile = () => {
    setFileRows(null);
    setFileName("");
    setParseError("");
    setResult(null);
  };

  const handleClose = () => {
    if (submitting) return;
    setParseError("");
    setResult(null);
    onClose();
  };

  const handleUpload = async () => {
    if (rows.length === 0) return;
    setParseError("");
    setSubmitting(true);
    try {
      let response;
      if (mode === "countries") {
        response = await onSubmit(rows);
      } else if (mode === "providers") {
        if (!activeCountryId) {
          throw new Error("Please select a Country ID first.");
        }
        response = await onSubmit({
          countryId: activeCountryId,
          providers: rows,
        });
      } else {
        if (!activeCountryId) {
          throw new Error("Please select a Country ID first.");
        }
        response = await onSubmit({
          countryId: activeCountryId,
          providerId:
            activeProviderId !== "__auto__" ? activeProviderId : undefined,
          games: rows,
        });
      }
      setResult(response?.meta || { insertedCount: rows.length, skippedCount: 0 });
    } catch (err) {
      setParseError(err?.message || "Bulk upload failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={meta.title}
      subtitle={meta.subtitle}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 font-sans">
        {/* Phase 1: Country / Provider Selectors */}
        {(mode === "providers" || mode === "games") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)]">
            <div className={mode === "providers" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
              <label className="block text-xs font-bold text-[var(--ab-heading)]">
                1. Target Country (Country ID) *
              </label>
              <select
                value={activeCountryId}
                onChange={(e) => {
                  setCountryId(e.target.value);
                  setProviderId("__auto__");
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
              >
                <option value="" disabled>
                  Select Country ID
                </option>
                {countries.map((c) => (
                  <option key={c.countryId} value={c.countryId}>
                    {c.name} ({c.code}) · {c.countryId}
                  </option>
                ))}
              </select>
            </div>

            {mode === "games" && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[var(--ab-heading)]">
                  2. Provider (from {activeCountryId || "Country"})
                </label>
                <select
                  value={activeProviderId}
                  onChange={(e) => setProviderId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
                >
                  <option value="__auto__">
                    Auto-match from file&apos;s Provider column ({countryProviders.length} in country)
                  </option>
                  {countryProviders.map((p) => (
                    <option key={p.providerId} value={p.providerId}>
                      {p.name} · {p.providerId}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* File Upload Dropzone */}
        <div className="rounded-xl border-2 border-dashed border-[var(--ab-border)] hover:border-[#11B2BF] p-4 transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E5F4F6] dark:bg-[#071F29] flex items-center justify-center text-[#0A7985] dark:text-[#11B2BF]">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[var(--ab-heading)]">
                    {fileName
                      ? fileName
                      : "Upload PDF, Excel Sheet, CSV, HTML, JSON, or TXT"}
                  </span>
                  <Badge variant="gold">Max {MAX_UPLOAD_MB} MB accepted</Badge>
                </div>
                <div className="text-[11px] text-[var(--ab-text)] mt-0.5">
                  {fileName
                    ? `${rows.length.toLocaleString()} rows parsed and ready`
                    : "Supports .pdf, .xlsx, .xls, .csv, .html (Provider_list_2025 / List_of_games)"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {fileName && (
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="px-3 py-1.5 rounded-lg border border-[var(--ab-border)] text-xs font-semibold text-[var(--ab-heading)] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#071F29] dark:bg-[#11B2BF] text-white dark:text-[#071F29] text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Choose File
                <input
                  type="file"
                  accept={meta.accept}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Or Paste Text */}
        {!fileName && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ab-heading)]">
              Or paste list (one item per line, CSV, or JSON array)
            </label>
            <textarea
              rows={5}
              value={textInput}
              onChange={(e) => {
                setTextInput(e.target.value);
                setResult(null);
              }}
              placeholder={meta.placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] font-mono text-xs text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
            />
          </div>
        )}

        {activeError && (
          <div className="p-3 rounded-xl bg-[#FCECEC] dark:bg-[#3A161A] border border-[#C73A32]/40 text-xs font-medium text-[#B42318] dark:text-[#FDA29B]">
            {activeError}
          </div>
        )}

        {/* Preview Summary */}
        {rows.length > 0 && !result && (
          <div className="p-3.5 rounded-xl bg-[var(--ab-bg)] border border-[var(--ab-border)] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ab-heading)]">
                Preview ({rows.length.toLocaleString()} rows ready)
              </span>
              {mode === "providers" && activeCountryId && (
                <Badge variant="teal">Target: {activeCountryId}</Badge>
              )}
              {mode === "games" && activeCountryId && (
                <Badge variant="teal">
                  {activeCountryId} →{" "}
                  {activeProviderId === "__auto__"
                    ? "Auto-match Provider"
                    : activeProviderId}
                </Badge>
              )}
            </div>
            <div className="max-h-36 overflow-y-auto divide-y divide-[var(--ab-border)] text-xs">
              {rows.slice(0, 8).map((row, idx) => (
                <div
                  key={idx}
                  className="py-1.5 flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-[var(--ab-heading)] truncate">
                    {row.name}
                  </span>
                  <span className="text-[11px] text-[var(--ab-text)] shrink-0">
                    {row.provider || row.region || row.gameId || "Ready"}
                  </span>
                </div>
              ))}
              {rows.length > 8 && (
                <div className="pt-1.5 text-[11px] text-[var(--ab-text)]">
                  + {(rows.length - 8).toLocaleString()} more rows...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Result Banner */}
        {result && (
          <div className="p-4 rounded-xl bg-[#E7F6EF] dark:bg-[#0B2A36] border border-[#1D9D69]/40 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#157A4F] dark:text-[#4ED298]">
              <CheckCircle2 className="w-4 h-4" />
              Bulk upload completed: {result.insertedCount} added,{" "}
              {result.skippedCount || 0} skipped
            </div>
            {Array.isArray(result.skipped) && result.skipped.length > 0 && (
              <div className="max-h-24 overflow-y-auto text-[11px] text-[var(--ab-text)] space-y-0.5">
                {result.skipped.slice(0, 10).map((s, idx) => (
                  <div key={idx}>
                    • {s.name || `Row ${s.index + 1}`}: {s.reason}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border border-[var(--ab-border)] text-xs font-semibold text-[var(--ab-heading)] cursor-pointer"
          >
            {result ? "Done" : "Cancel"}
          </button>
          {!result && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={submitting || rows.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? "Uploading..."
                : `Import ${rows.length.toLocaleString()} ${mode}`}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
