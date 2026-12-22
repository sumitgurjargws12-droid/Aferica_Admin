import { Suspense } from "react";
import { DashboardShell } from "../../components/layout/DashboardShell";
import { GamesManager } from "../../components/dashboard/GamesManager";

export default function GamesPage() {
  return (
    <DashboardShell
      title="Games Catalog"
      subtitle="Filter by provider, search titles, and add or delete games."
    >
      <Suspense
        fallback={
          <div className="h-64 rounded-2xl bg-[var(--ab-surface)] border border-[var(--ab-border)] animate-pulse" />
        }
      >
        <GamesManager />
      </Suspense>
    </DashboardShell>
  );
}
