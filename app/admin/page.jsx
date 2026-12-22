"use client";

import { DashboardShell } from "../../components/layout/DashboardShell";
import { AdminProfileManager } from "../../components/auth/AdminProfileManager";

export default function AdminAccountPage() {
  return (
    <DashboardShell
      title="Admin Account"
      subtitle="Manage admin profile details, login ID, and password"
    >
      <AdminProfileManager />
    </DashboardShell>
  );
}
