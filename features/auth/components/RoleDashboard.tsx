"use client";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AppLayout } from "@/features/layout/components/AppLayout";
import { EmployeeDashboard, AgentDashboard, AdminDashboard } from "@/features/dashboard/components/DashboardPanels";
import type { UserRole } from "@/lib/constants/roles";
import { useAuth } from "@/features/auth/AuthProvider";

export function RoleDashboard({ role }: { role: UserRole }) {
  return <ProtectedRoute roles={[role]}><DashboardContent role={role} /></ProtectedRoute>;
}

function DashboardContent({ role }: { role: UserRole }) {
  const { user } = useAuth();
  if (!user) return null;
  return <AppLayout>{role === "employee" ? <EmployeeDashboard name={user.name} /> : role === "agent" ? <AgentDashboard name={user.name} /> : <AdminDashboard name={user.name} />}</AppLayout>;
}
