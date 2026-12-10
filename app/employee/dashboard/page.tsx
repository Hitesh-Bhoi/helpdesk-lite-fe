import { RoleDashboard } from "@/features/auth/components/RoleDashboard";
import { USER_ROLES } from "@/lib/constants/roles";
export default function EmployeeDashboardPage() { return <RoleDashboard role={USER_ROLES.EMPLOYEE} />; }
