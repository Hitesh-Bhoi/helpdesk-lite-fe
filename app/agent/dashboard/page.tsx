import { RoleDashboard } from "@/features/auth/components/RoleDashboard";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is for the agent to view their dashboard. It uses the RoleDashboard component with the role prop set to USER_ROLES.AGENT, which displays the dashboard for the agent user.
export default function AgentDashboardPage() {
  return <RoleDashboard role={USER_ROLES.AGENT} />;
}
