import { DashboardShell } from "../../components/layout/DashboardShell";
import { ProvidersManager } from "../../components/dashboard/ProvidersManager";

export default function ProvidersPage() {
  return (
    <DashboardShell
      title="Game Providers"
      subtitle="Manage studios and inspect live game counts per provider."
    >
      <ProvidersManager />
    </DashboardShell>
  );
}
