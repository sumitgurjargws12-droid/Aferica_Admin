"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { PROVIDER_GROUPS } from "../../config/api.config";
import { useCatalog } from "../../hooks/useCatalogContext";
import { getItemCountryIds } from "../../utils/countryHelpers";
import { Badge } from "../ui/Badge";
import { SearchInput } from "../ui/SearchInput";
import { FilterPills } from "../ui/FilterPills";
import { DataTable } from "../ui/DataTable";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { AddProviderModal } from "./AddProviderModal";
import { BulkImportModal } from "./BulkImportModal";

export function ProvidersManager() {
  const {
    countries,
    providers,
    loading,
    addProvider,
    bulkAddProviders,
    editProvider,
    removeProvider,
    bulkRemoveProviders,
    pushToast,
  } = useCatalog();

  const [countryFilter, setCountryFilter] = useState("all");
  const [group, setGroup] = useState("All providers");
  const [query, setQuery] = useState("");
  const [onlyWithGames, setOnlyWithGames] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [cascadeDelete, setCascadeDelete] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkDeleteMode, setBulkDeleteMode] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkCascade, setBulkCascade] = useState(true);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const toggleBulkDeleteMode = () => {
    setBulkDeleteMode((prev) => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  };

  const groupOptions = useMemo(() => {
    return [
      { value: "All providers", label: `All · ${providers.length}` },
      ...PROVIDER_GROUPS.map((g) => ({ value: g, label: g })),
    ];
  }, [providers.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return providers.filter((p) => {
      const ids = getItemCountryIds(p);
      if (countryFilter !== "all" && !ids.includes(countryFilter)) return false;
      if (group !== "All providers" && p.group !== group) return false;
      if (onlyWithGames && (p.gameCount || 0) === 0) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.slug.toLowerCase().includes(q) &&
        !(p.providerId || "").toLowerCase().includes(q) &&
        !ids.some((id) => id.toLowerCase().includes(q)) &&
        !(p.countryName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [providers, countryFilter, group, onlyWithGames, query]);

  const selectedProvidersList = useMemo(
    () => providers.filter((p) => selectedIds.has(p.providerId)),
    [providers, selectedIds]
  );

  const selectedLinkedGamesTotal = useMemo(
    () =>
      selectedProvidersList.reduce((sum, p) => sum + (p.gameCount || 0), 0),
    [selectedProvidersList]
  );

  const toggleRow = (key) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAllVisible = (visibleKeys) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected =
        visibleKeys.length > 0 && visibleKeys.every((k) => next.has(k));
      if (allSelected) {
        visibleKeys.forEach((k) => next.delete(k));
      } else {
        visibleKeys.forEach((k) => next.add(k));
      }
      return next;
    });
  };

  const openAdd = () => {
    setEditingProvider(null);
    setModalOpen(true);
  };

  const openEdit = (provider) => {
    setEditingProvider(provider);
    setModalOpen(true);
  };

  const handleSaveProvider = async (payload) => {
    if (editingProvider) {
      return editProvider(editingProvider.providerId || editingProvider.slug, payload);
    }
    return addProvider(payload);
  };

  const handleOpenDelete = (provider) => {
    setCascadeDelete((provider.gameCount || 0) > 0);
    setDeleteTarget(provider);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeProvider(deleteTarget.providerId || deleteTarget.slug, {
        name: deleteTarget.name,
        cascade: cascadeDelete,
      });
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.providerId);
        return next;
      });
      setDeleteTarget(null);
    } catch (err) {
      pushToast({
        title: "Delete failed",
        description: err?.message || "Could not delete provider.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedProvidersList.length === 0) return;
    setBulkDeleting(true);
    try {
      const ids = selectedProvidersList.map((p) => p.providerId);
      await bulkRemoveProviders(ids, { cascade: bulkCascade });
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
      setBulkDeleteMode(false);
    } catch (err) {
      pushToast({
        title: "Bulk delete failed",
        description: err?.message || "Could not delete selected providers.",
        variant: "error",
      });
    } finally {
      setBulkDeleting(false);
    }
  };

  const columns = [
    {
      key: "providerId",
      label: "Provider ID",
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[#0A7985] dark:text-[#11B2BF]">
          {row.providerId}
        </span>
      ),
    },
    {
      key: "name",
      label: "Provider",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E5F4F6] dark:bg-[#071F29] flex items-center justify-center font-heading font-bold text-xs text-[#0A7985] dark:text-[#11B2BF] shrink-0">
            {row.code}
          </div>
          <div>
            <div className="font-heading font-bold text-sm text-[var(--ab-heading)]">
              {row.name}
            </div>
            <div className="font-mono text-[11px] text-[var(--ab-text)]">
              /{row.slug}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "countryId",
      label: "Countries",
      render: (row) => {
        const ids = getItemCountryIds(row);
        const codes = Array.isArray(row.countryCodes) && row.countryCodes.length > 0
          ? row.countryCodes
          : [row.countryCode || row.countryId];
        const namesTitle =
          Array.isArray(row.countryNames) && row.countryNames.length > 0
            ? row.countryNames.join(", ")
            : row.countryName || row.countryId;
        return (
          <div className="flex flex-wrap items-center gap-1" title={namesTitle}>
            <Badge variant="teal">{codes[0]}</Badge>
            {ids.length > 1 ? (
              <Badge variant="neutral">+{ids.length - 1} more</Badge>
            ) : (
              <span className="text-xs text-[var(--ab-text)]">
                {row.countryName || row.countryId}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "group",
      label: "Group",
      render: (row) => <Badge variant="neutral">{row.group}</Badge>,
    },
    {
      key: "gameCount",
      label: "Games",
      render: (row) => (
        <Link
          href={`/games?countryId=${encodeURIComponent(row.countryId)}&provider=${encodeURIComponent(row.providerId)}`}
          className="inline-flex items-center gap-1 hover:underline"
        >
          <Badge variant={(row.gameCount || 0) > 0 ? "gold" : "neutral"}>
            {(row.gameCount || 0).toLocaleString()} games
          </Badge>
        </Link>
      ),
    },
    {
      key: "link",
      label: "Link",
      render: (row) =>
        row.link ? (
          <a
            href={row.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A7985] dark:text-[#11B2BF] hover:underline"
          >
            Open <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-xs text-[var(--ab-text)]/60">—</span>
        ),
    },
    {
      key: "actions",
      label: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Link
            href={`/games?countryId=${encodeURIComponent(row.countryId)}&provider=${encodeURIComponent(row.providerId)}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--ab-border)] text-xs font-semibold text-[var(--ab-heading)] hover:border-[#11B2BF] transition-colors"
          >
            Games <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => handleOpenDelete(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C73A32]/30 text-[#C73A32] hover:bg-[#C73A32] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search provider name or ID..."
            ariaLabel="Search providers"
            className="w-full sm:w-72"
          />

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="px-3.5 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] font-sans text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          >
            <option value="all">All countries ({countries.length})</option>
            {countries.map((c) => (
              <option key={c.countryId} value={c.countryId}>
                {c.name} ({c.code}) · {c.countryId}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleBulkDeleteMode}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border font-sans text-xs font-bold cursor-pointer transition-colors ${
              bulkDeleteMode
                ? "border-[#C73A32] bg-[#C73A32]/10 text-[#C73A32]"
                : "border-[var(--ab-border)] bg-[var(--ab-surface)] hover:border-[#C73A32]/60 text-[var(--ab-heading)]"
            }`}
          >
            <Trash2 className="w-4 h-4 text-[#C73A32]" />{" "}
            {bulkDeleteMode ? "Exit Bulk Delete" : "Bulk Delete"}
          </button>
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--ab-border)] bg-[var(--ab-surface)] hover:border-[#11B2BF] text-[var(--ab-heading)] font-sans text-xs font-bold cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 text-[#0A7985] dark:text-[#11B2BF]" /> Bulk Import
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E7A92B] hover:bg-[#f0b742] text-[#071F29] font-sans text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Provider
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills options={groupOptions} value={group} onChange={setGroup} />

        <button
          type="button"
          onClick={() => setOnlyWithGames((prev) => !prev)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            onlyWithGames
              ? "bg-[#0A7985] text-white"
              : "bg-[var(--ab-surface)] text-[var(--ab-text)] border border-[var(--ab-border)] hover:border-[#11B2BF]"
          }`}
        >
          With games only
        </button>
      </div>

      {bulkDeleteMode && (
        <div className="px-4 py-3 rounded-2xl bg-[#071F29] text-white border border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="font-sans text-xs sm:text-sm">
            {selectedProvidersList.length > 0 ? (
              <>
                <strong className="text-[#E7A92B]">
                  {selectedProvidersList.length}
                </strong>{" "}
                provider(s) selected ({selectedLinkedGamesTotal.toLocaleString()}{" "}
                linked games)
              </>
            ) : (
              "Tick the providers you want to delete."
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleBulkDeleteMode}
              className="px-3 py-1.5 rounded-lg border border-white/20 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedProvidersList.length === 0}
              onClick={() => {
                setBulkCascade(selectedLinkedGamesTotal > 0);
                setBulkDeleteOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#C73A32] hover:bg-[#b12f28] text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Selected (
              {selectedProvidersList.length})
            </button>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.providerId || row.slug}
        loading={loading}
        emptyTitle="No providers match your filter"
        emptyDescription="Select another country or add a new provider."
        selection={
          bulkDeleteMode
            ? {
                selectedKeys: selectedIds,
                onToggleRow: toggleRow,
                onToggleAll: toggleAllVisible,
              }
            : null
        }
      />

      <AddProviderModal
        key={editingProvider?.providerId || `new-prov-${countryFilter}`}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveProvider}
        countries={countries}
        defaultCountryId={countryFilter !== "all" ? countryFilter : ""}
        initialData={editingProvider}
      />

      <BulkImportModal
        key={bulkOpen ? `bulk-prov-${countryFilter}` : "bulk-prov-closed"}
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        mode="providers"
        countries={countries}
        defaultCountryId={countryFilter !== "all" ? countryFilter : ""}
        onSubmit={bulkAddProviders}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Provider"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" (${deleteTarget.providerId})?`
            : ""
        }
        confirmLabel="Delete Provider"
        extraContent={
          deleteTarget && (deleteTarget.gameCount || 0) > 0 ? (
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF6E4] dark:bg-[#E7A92B]/10 border border-[#E7A92B]/40 text-xs text-[var(--ab-heading)] cursor-pointer">
              <input
                type="checkbox"
                checked={cascadeDelete}
                onChange={(e) => setCascadeDelete(e.target.checked)}
                className="mt-0.5 accent-[#C73A32]"
              />
              <span>
                Also delete all{" "}
                <strong>{deleteTarget.gameCount} games</strong> linked to{" "}
                <strong>{deleteTarget.name}</strong>.
              </span>
            </label>
          ) : null
        }
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => !bulkDeleting && setBulkDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        loading={bulkDeleting}
        title="Bulk Delete Providers"
        description={`Are you sure you want to delete ${selectedProvidersList.length} selected provider(s)?`}
        confirmLabel={`Delete ${selectedProvidersList.length} Providers`}
        extraContent={
          selectedLinkedGamesTotal > 0 ? (
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF6E4] dark:bg-[#E7A92B]/10 border border-[#E7A92B]/40 text-xs text-[var(--ab-heading)] cursor-pointer">
              <input
                type="checkbox"
                checked={bulkCascade}
                onChange={(e) => setBulkCascade(e.target.checked)}
                className="mt-0.5 accent-[#C73A32]"
              />
              <span>
                Also delete all{" "}
                <strong>{selectedLinkedGamesTotal.toLocaleString()} games</strong>{" "}
                linked to the selected providers.
              </span>
            </label>
          ) : null
        }
      />
    </div>
  );
}
