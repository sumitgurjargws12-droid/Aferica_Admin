import { DashboardShell } from "../../components/layout/DashboardShell";
import { PerformancePanel } from "../../components/dashboard/PerformancePanel";

export default function PerformancePage() {
  return (
    <DashboardShell
      title="Performance & Charts"
      subtitle="Visual analytics for games, providers, regional markets, and system health."
    >
      <PerformancePanel />
    </DashboardShell>
  );
}
