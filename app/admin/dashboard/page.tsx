import { RoleDashboard } from "@/features/auth/components/RoleDashboard";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is protected and only accessible to users with the "admin" role.
export default function AdminDashboardPage() {
  return <RoleDashboard role={USER_ROLES.ADMIN} />;
}
