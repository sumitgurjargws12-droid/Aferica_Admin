import { DashboardShell } from "../../components/layout/DashboardShell";
import { CountriesManager } from "../../components/dashboard/CountriesManager";

export default function CountriesPage() {
  return (
    <DashboardShell
      title="Countries"
      subtitle="Add or remove African markets in the directory."
    >
      <CountriesManager />
    </DashboardShell>
  );
}
