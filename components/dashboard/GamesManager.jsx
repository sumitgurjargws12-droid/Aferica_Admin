"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Monitor, Pencil, Plus, Smartphone, Trash2, Upload } from "lucide-react";
import { useCatalog } from "../../hooks/useCatalogContext";
import { useGamesBrowser } from "../../hooks/useGamesBrowser";
import { getItemCountryIds } from "../../utils/countryHelpers";
import { Badge } from "../ui/Badge";
import { SearchInput } from "../ui/SearchInput";
import { FilterPills } from "../ui/FilterPills";
import { DataTable } from "../ui/DataTable";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { AddGameModal } from "./AddGameModal";
import { BulkImportModal } from "./BulkImportModal";

const DEVICE_OPTIONS = [
  { value: "all", label: "All devices" },
  { value: "mobile", label: "Mobile" },
  { value: "desktop", label: "Desktop" },
];

export function GamesManager() {
  const searchParams = useSearchParams();
  const initialProvider = searchParams.get("provider") || "all";
  const initialCountry = searchParams.get("countryId") || "all";

  const { countries, providers, pushToast } = useCatalog();
  const {
    countryId,
    setCountryId,
    provider,
    setProvider,
    query,
    setQuery,
    device,
    setDevice,
    setPage,
    loading,
    gamesPage,
    addGame,
    bulkAddGames,
    editGame,
    removeGame,
    bulkRemoveGames,
  } = useGamesBrowser(initialProvider, initialCountry);

  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkDeleteMode, setBulkDeleteMode] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const toggleBulkDeleteMode = () => {
    setBulkDeleteMode((prev) => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  };

  const filteredProvidersForDropdown = useMemo(() => {
    if (countryId === "all") return providers;
    return providers.filter((p) => getItemCountryIds(p).includes(countryId));
  }, [providers, countryId]);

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
    setEditingGame(null);
    setModalOpen(true);
  };

  const openEdit = (game) => {
    setEditingGame(game);
    setModalOpen(true);
  };

  const handleSaveGame = async (payload) => {
    if (editingGame) {
      return editGame(editingGame.id, payload);
    }
    return addGame(payload);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeGame(deleteTarget.id, deleteTarget.name);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      setDeleteTarget(null);
    } catch (err) {
      pushToast({
        title: "Delete failed",
        description: err?.message || "Could not delete game.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    setBulkDeleting(true);
    try {
      await bulkRemoveGames(ids);
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
      setBulkDeleteMode(false);
    } catch (err) {
      pushToast({
        title: "Bulk delete failed",
        description: err?.message || "Could not delete selected games.",
        variant: "error",
      });
    } finally {
      setBulkDeleting(false);
    }
  };

  const columns = [
    {
      key: "gameId",
      label: "Game ID",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0A7985] dark:text-[#11B2BF]">
          #{row.gameId}
        </span>
      ),
    },
    {
      key: "name",
      label: "Game Name",
      render: (row) => (
        <div className="font-heading font-bold text-sm text-[var(--ab-heading)]">
          {row.name}
        </div>
      ),
    },
    {
      key: "countryId",
      label: "Countries",
      render: (row) => {
        const ids = getItemCountryIds(row);
        const namesTitle =
          Array.isArray(row.countryNames) && row.countryNames.length > 0
            ? row.countryNames.join(", ")
            : row.countryName || row.countryId;
        return (
          <div className="flex flex-wrap items-center gap-1" title={namesTitle}>
            <Badge variant="neutral">{row.countryCode || row.countryId}</Badge>
            {ids.length > 1 ? (
              <Badge variant="teal">+{ids.length - 1} more</Badge>
            ) : (
              row.countryName && (
                <span className="text-xs text-[var(--ab-text)]">
                  {row.countryName}
                </span>
              )
            )}
          </div>
        );
      },
    },
    {
      key: "providerId",
      label: "Provider ID",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Badge variant="teal">{row.providerId}</Badge>
          <span className="text-xs text-[var(--ab-heading)] font-medium">
            {row.providerName || row.providerSlug}
          </span>
        </div>
      ),
    },
    {
      key: "platforms",
      label: "Platforms",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {row.mobile && (
            <Badge variant="green">
              <Smartphone className="w-3 h-3" /> Mobile
            </Badge>
          )}
          {row.desktop && (
            <Badge variant="neutral">
              <Monitor className="w-3 h-3" /> Desktop
            </Badge>
          )}
        </div>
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
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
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
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 flex-wrap">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search game, game ID, or provider ID..."
            ariaLabel="Search games"
            className="w-full sm:w-64"
          />

          <select
            value={countryId}
            onChange={(e) => setCountryId(e.target.value)}
            aria-label="Filter by country"
            className="px-3.5 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] font-sans text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          >
            <option value="all">All countries ({countries.length})</option>
            {countries.map((c) => (
              <option key={c.countryId} value={c.countryId}>
                {c.name} · {c.countryId}
              </option>
            ))}
          </select>

          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            aria-label="Filter by provider"
            className="px-3.5 py-2.5 rounded-xl bg-[var(--ab-surface)] border border-[var(--ab-border)] font-sans text-sm text-[var(--ab-heading)] focus:outline-none focus:border-[#11B2BF]"
          >
            <option value="all">
              All providers ({filteredProvidersForDropdown.length})
            </option>
            {filteredProvidersForDropdown.map((p) => (
              <option key={p.providerId} value={p.providerId}>
                {p.name} · {p.providerId} ({p.gameCount ?? 0})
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
            <Plus className="w-4 h-4" /> Add Game
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          options={DEVICE_OPTIONS}
          value={device}
          onChange={setDevice}
        />

        <span className="font-sans text-xs font-semibold text-[var(--ab-text)]">
          Showing {gamesPage.total.toLocaleString()} matching games
        </span>
      </div>

      {bulkDeleteMode && (
        <div className="px-4 py-3 rounded-2xl bg-[#071F29] text-white border border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="font-sans text-xs sm:text-sm">
            {selectedIds.size > 0 ? (
              <>
                <strong className="text-[#E7A92B]">{selectedIds.size}</strong>{" "}
                game(s) selected
              </>
            ) : (
              "Tick the games you want to delete."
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
              disabled={selectedIds.size === 0}
              onClick={() => setBulkDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#C73A32] hover:bg-[#b12f28] text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Selected (
              {selectedIds.size})
            </button>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={gamesPage.items}
        rowKey="id"
        loading={loading}
        emptyTitle="No games found"
        emptyDescription="Try selecting another country/provider or adding a new game."
        pagination={{
          page: gamesPage.page,
          totalPages: gamesPage.totalPages,
          total: gamesPage.total,
          onPageChange: setPage,
        }}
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

      <AddGameModal
        key={editingGame?.id || `new-game-${countryId}-${provider}`}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveGame}
        countries={countries}
        providers={providers}
        defaultCountryId={countryId !== "all" ? countryId : ""}
        defaultProviderId={provider !== "all" ? provider : ""}
        initialData={editingGame}
      />

      <BulkImportModal
        key={bulkOpen ? `bulk-game-${countryId}-${provider}` : "bulk-game-closed"}
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        mode="games"
        countries={countries}
        providers={providers}
        defaultCountryId={countryId !== "all" ? countryId : ""}
        defaultProviderId={provider !== "all" ? provider : ""}
        onSubmit={bulkAddGames}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Game"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" (#${deleteTarget.gameId}) from ${deleteTarget.countryId} / ${deleteTarget.providerId}?`
            : ""
        }
        confirmLabel="Delete Game"
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => !bulkDeleting && setBulkDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        loading={bulkDeleting}
        title="Bulk Delete Games"
        description={`Are you sure you want to delete ${selectedIds.size} selected game(s) from the catalog?`}
        confirmLabel={`Delete ${selectedIds.size} Games`}
      />
    </div>
  );
}
