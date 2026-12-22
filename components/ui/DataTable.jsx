"use client";

export function DataTable({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try clearing your search or adding a new item.",
  pagination = null,
  selection = null,
}) {
  const resolveKey = (row, idx) =>
    typeof rowKey === "function" ? rowKey(row, idx) : row[rowKey];

  const visibleKeys = rows.map((row, idx) => resolveKey(row, idx));
  const allVisibleSelected =
    Boolean(selection) &&
    visibleKeys.length > 0 &&
    visibleKeys.every((k) => selection.selectedKeys.has(k));

  const totalColSpan = columns.length + (selection ? 1 : 0);

  return (
    <div className="rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] overflow-hidden shadow-[0_12px_32px_-18px_rgba(7,31,41,0.35)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[var(--ab-border)] bg-[#E8F3F5]/70 dark:bg-[#071F29]/70">
              {selection && (
                <th className="pl-5 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    checked={allVisibleSelected}
                    disabled={loading || visibleKeys.length === 0}
                    onChange={() => selection.onToggleAll(visibleKeys)}
                    className="w-4 h-4 accent-[#0A7985] cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-3.5 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ab-text)] ${
                    col.headerClassName || ""
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--ab-border)]">
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx}>
                  {selection && (
                    <td className="pl-5 pr-2 py-4">
                      <div className="h-4 w-4 rounded bg-black/10 dark:bg-white/10 animate-pulse" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4">
                      <div className="h-4 w-28 rounded bg-black/10 dark:bg-white/10 animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={totalColSpan} className="px-6 py-12 text-center">
                  <div className="font-heading font-bold text-base text-[var(--ab-heading)]">
                    {emptyTitle}
                  </div>
                  <p className="mt-1 font-sans text-xs text-[var(--ab-text)]">
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const key = resolveKey(row, idx);
                const checked = Boolean(selection?.selectedKeys.has(key));
                return (
                  <tr
                    key={key}
                    className={`transition-colors ${
                      checked
                        ? "bg-[#E5F4F6]/60 dark:bg-[#11B2BF]/10"
                        : "hover:bg-[#E8F3F5]/40 dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    {selection && (
                      <td className="pl-5 pr-2 py-3.5 w-10">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${key}`}
                          checked={checked}
                          onChange={() => selection.onToggleRow(key)}
                          className="w-4 h-4 accent-[#0A7985] cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-5 py-3.5 font-sans text-sm text-[var(--ab-heading)] ${
                          col.cellClassName || ""
                        }`}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="px-5 py-3.5 border-t border-[var(--ab-border)] flex flex-wrap items-center justify-between gap-3 font-sans text-xs">
          <span className="text-[var(--ab-text)]">
            Page <strong className="text-[var(--ab-heading)]">{pagination.page}</strong> of{" "}
            <strong className="text-[var(--ab-heading)]">{pagination.totalPages}</strong> ·{" "}
            {pagination.total.toLocaleString()} total
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              className="px-3.5 py-1.5 rounded-lg border border-[var(--ab-border)] text-[var(--ab-heading)] font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[#11B2BF]"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              className="px-3.5 py-1.5 rounded-lg bg-[#E7A92B] text-[#071F29] font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[#f0b742]"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
