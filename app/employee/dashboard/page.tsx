import { RoleDashboard } from "@/features/auth/components/RoleDashboard";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is for the employee to view their dashboard. It uses the RoleDashboard component with the role prop set to USER_ROLES.EMPLOYEE, which displays the dashboard for the employee user.
export default function EmployeeDashboardPage() {
  return <RoleDashboard role={USER_ROLES.EMPLOYEE} />;
}
