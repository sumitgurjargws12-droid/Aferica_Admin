import { DashboardShell } from "../components/layout/DashboardShell";
import { OverviewPanel } from "../components/dashboard/OverviewPanel";

export default function DashboardHomePage() {
  return (
    <DashboardShell
      title="Overview"
      subtitle="Live totals for games, providers, and active countries."
    >
      <OverviewPanel />
    </DashboardShell>
  );
}
