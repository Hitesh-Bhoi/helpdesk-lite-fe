"use client";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import type { UserRole } from "@/lib/constants/roles";
import { useAuth } from "@/features/auth/AuthProvider";

export function RoleDashboard({ role }: { role: UserRole }) {
  return <ProtectedRoute roles={[role]}><DashboardContent role={role} /></ProtectedRoute>;
}

function DashboardContent({ role }: { role: UserRole }) {
  const { user, logout } = useAuth();
  const roleTitle: Record<UserRole, string> = { employee: "Employee", agent: "Agent", admin: "Admin" };
  return (
    <main className="min-h-screen bg-[#f4f7fb] p-6 sm:p-10">
      <div className="mx-auto max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dce4ee] pb-5">
          <div><p className="text-xs font-bold uppercase tracking-widest text-[#0f766e]">HelpDesk Lite</p><h1 className="mt-1 text-2xl font-semibold text-[#16263b]">{roleTitle[role]} workspace</h1></div>
          <button onClick={() => void logout()} className="rounded-lg border border-[#dce4ee] px-4 py-2 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]">Sign out</button>
        </header>
        <p className="mt-8 text-sm text-[#65758b]">Signed in as <span className="font-semibold text-[#26384e]">{user?.name}</span>. Your workspace is ready.</p>
      </div>
    </main>
  );
}
