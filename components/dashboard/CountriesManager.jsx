"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { REGIONS } from "@/config/api.config";
import { useCatalog } from "@/hooks/useCatalogContext";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterPills } from "@/components/ui/FilterPills";
import { DataTable } from "@/components/ui/DataTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AddCountryModal } from "@/components/dashboard/AddCountryModal";
import { BulkImportModal } from "@/components/dashboard/BulkImportModal";

export function CountriesManager() {
  const {
    countries,
    loading,
    addCountry,
    bulkAddCountries,
    editCountry,
    removeCountry,
    pushToast,
  } = useCatalog();

  const [region, setRegion] = useState("All countries");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [cascadeDelete, setCascadeDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const regionOptions = useMemo(() => {
    return [
      { value: "All countries", label: `All · ${countries.length}` },
      ...REGIONS.map((r) => ({
        value: r,
        label: `${r} · ${countries.filter((c) => c.region === r).length}`,
      })),
    ];
  }, [countries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (region !== "All countries" && c.region !== region) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.code.toLowerCase().includes(q) &&
        !(c.countryId || "").toLowerCase().includes(q) &&
        !c.region.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [countries, region, query]);

  const openAdd = () => {
    setEditingCountry(null);
    setModalOpen(true);
  };

  const openEdit = (country) => {
    setEditingCountry(country);
    setModalOpen(true);
  };

  const handleSaveCountry = async (payload) => {
    if (editingCountry) {
      return editCountry(editingCountry.countryId || editingCountry.slug, payload);
    }
    return addCountry(payload);
  };

  const handleOpenDelete = (country) => {
    setCascadeDelete((country.providerCount || 0) > 0 || (country.gameCount || 0) > 0);
    setDeleteTarget(country);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeCountry(deleteTarget.countryId || deleteTarget.slug, {
        name: deleteTarget.name,
        cascade: cascadeDelete,
      });
      setDeleteTarget(null);
    } catch (err) {
      pushToast({
        title: "Delete failed",
        description: err?.message || "Could not delete country.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "countryId",
      label: "Country ID",
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[#0A7985] dark:text-[#11B2BF]">
          {row.countryId}
        </span>
      ),
    },
    {
      key: "name",
      label: "Country",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-6 rounded overflow-hidden border border-black/15 flex flex-col shrink-0">
            {(row.flagColors || ["#11B2BF", "#E7A92B", "#071F29"])
              .slice(0, 3)
              .map((color, idx) => (
                <span
                  key={idx}
                  className="flex-1 w-full"
                  style={{ backgroundColor: color }}
                />
              ))}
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
      key: "code",
      label: "Code",
      render: (row) => <Badge variant="teal">{row.code}</Badge>,
    },
    {
      key: "region",
      label: "Region",
      render: (row) => (
        <span className="text-xs font-medium text-[var(--ab-text)]">
          {row.region}
        </span>
      ),
    },
    {
      key: "stats",
      label: "Providers / Games",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Badge variant="neutral">{row.providerCount ?? 0} prov</Badge>
          <Badge variant={(row.gameCount || 0) > 0 ? "gold" : "neutral"}>
            {(row.gameCount ?? 0).toLocaleString()} games
          </Badge>
        </div>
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
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--ab-border)] text-[var(--ab-heading)] hover:border-[#11B2BF] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => handleOpenDelete(row)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#C73A32]/30 text-[#C73A32] hover:bg-[#C73A32] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search country name, code, or ID..."
          ariaLabel="Search countries"
          className="w-full md:w-80"
        />

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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
            <Plus className="w-4 h-4" /> Add Country
          </button>
        </div>
      </div>

      <FilterPills options={regionOptions} value={region} onChange={setRegion} />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.countryId || row.slug}
        loading={loading}
        emptyTitle="No countries match your filter"
        emptyDescription="Add a new country or clear the search filter."
      />

      <AddCountryModal
        key={editingCountry?.countryId || "new-country"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveCountry}
        initialData={editingCountry}
      />

      <BulkImportModal
        key={bulkOpen ? "bulk-countries-open" : "bulk-countries-closed"}
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        mode="countries"
        onSubmit={bulkAddCountries}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Country"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" (${deleteTarget.countryId})?`
            : ""
        }
        confirmLabel="Delete Country"
        extraContent={
          deleteTarget &&
          ((deleteTarget.providerCount || 0) > 0 ||
            (deleteTarget.gameCount || 0) > 0) ? (
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF6E4] dark:bg-[#E7A92B]/10 border border-[#E7A92B]/40 text-xs text-[var(--ab-heading)] cursor-pointer">
              <input
                type="checkbox"
                checked={cascadeDelete}
                onChange={(e) => setCascadeDelete(e.target.checked)}
                className="mt-0.5 accent-[#C73A32]"
              />
              <span>
                Also delete{" "}
                <strong>{deleteTarget.providerCount || 0} provider(s)</strong>{" "}
                and <strong>{deleteTarget.gameCount || 0} game(s)</strong>{" "}
                linked to {deleteTarget.countryId}.
              </span>
            </label>
          ) : null
        }
      />
    </div>
  );
}
