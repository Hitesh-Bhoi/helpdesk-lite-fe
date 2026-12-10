"use client";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import type { UserRole } from "@/lib/constants/roles";
import { useAuth } from "@/features/auth/AuthProvider";
import { AppLayout } from "@/features/layout/components/AppLayout";

export function RoleDashboard({ role }: { role: UserRole }) {
  return <ProtectedRoute roles={[role]}><DashboardContent role={role} /></ProtectedRoute>;
}

function DashboardContent({ role }: { role: UserRole }) {
  const { user } = useAuth();
  const roleTitle: Record<UserRole, string> = { employee: "Employee", agent: "Agent", admin: "Admin" };
  return (
    <AppLayout><section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 sm:p-8"><h1 className="text-2xl font-semibold text-[#16263b]">{roleTitle[role]} workspace</h1><p className="mt-3 text-sm text-[#65758b]">Signed in as <span className="font-semibold text-[#26384e]">{user?.name}</span>. Your workspace is ready.</p></section></AppLayout>
  );
}
