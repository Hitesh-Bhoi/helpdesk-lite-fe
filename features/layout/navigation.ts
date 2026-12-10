import type { LucideIcon } from "lucide-react";
import { ClipboardList, LayoutDashboard, Plus, Users, UserRoundCheck } from "lucide-react";
import type { UserRole } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";

export interface NavigationItem { label: string; href: string; icon: LucideIcon }

export const ROLE_NAVIGATION: Record<UserRole, NavigationItem[]> = {
  employee: [
    { label: "Dashboard", href: APP_ROUTES.employeeDashboard, icon: LayoutDashboard },
    { label: "My Tickets", href: "/employee/tickets", icon: ClipboardList },
    { label: "Create Ticket", href: "/employee/tickets/new", icon: Plus },
  ],
  agent: [
    { label: "Dashboard", href: APP_ROUTES.agentDashboard, icon: LayoutDashboard },
    { label: "All Tickets", href: "/agent/tickets", icon: ClipboardList },
    { label: "My Assignments", href: "/agent/assignments", icon: UserRoundCheck },
  ],
  admin: [
    { label: "Dashboard", href: APP_ROUTES.adminDashboard, icon: LayoutDashboard },
    { label: "All Tickets", href: "/admin/tickets", icon: ClipboardList },
    { label: "Manage Users", href: "/admin/users", icon: Users },
  ],
};
