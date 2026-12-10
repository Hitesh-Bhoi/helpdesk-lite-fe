"use client";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AppLayout } from "@/features/layout/components/AppLayout";
import {
  AdminDashboard,
  AgentDashboard,
  EmployeeDashboard,
} from "@/features/dashboard/components/DashboardPanels";
import { useAuth } from "@/features/auth/AuthProvider";
import type { UserRole } from "@/lib/constants/roles";

// This component renders a role-based dashboard for authenticated users. It uses the ProtectedRoute component to ensure that only users with the specified role can access the dashboard. Depending on the user's role (employee, agent, or admin), it renders the appropriate dashboard panel (EmployeeDashboard, AgentDashboard, or AdminDashboard) within the AppLayout. The user's name is passed as a prop to the respective dashboard panel for personalized display.
export function RoleDashboard({ role }: { role: UserRole }) {
  return (
    <ProtectedRoute roles={[role]}>
      <DashboardContent role={role} />
    </ProtectedRoute>
  );
}

// This component is responsible for rendering the content of the dashboard based on the user's role. It retrieves the authenticated user's information using the useAuth hook. If the user is not authenticated, it returns null. Depending on the role passed as a prop, it renders the corresponding dashboard panel (EmployeeDashboard, AgentDashboard, or AdminDashboard) and passes the user's name to the panel for display. The content is wrapped in the AppLayout for consistent layout styling.
function DashboardContent({ role }: { role: UserRole }) {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <AppLayout>
      {role === "employee" ? (
        <EmployeeDashboard name={user.name} />
      ) : role === "agent" ? (
        <AgentDashboard name={user.name} />
      ) : (
        <AdminDashboard name={user.name} />
      )}
    </AppLayout>
  );
}
