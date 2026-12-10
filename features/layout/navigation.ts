import type { LucideIcon } from "lucide-react";
import {
  ClipboardList,
  LayoutDashboard,
  Plus,
  Users,
  UserRoundCheck,
} from "lucide-react";
import type { UserRole } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  available: boolean;
}

export const ROLE_NAVIGATION: Record<UserRole, NavigationItem[]> = {
  employee: [
    {
      label: "Dashboard",
      href: APP_ROUTES.employeeDashboard,
      icon: LayoutDashboard,
      available: true,
    },
    {
      label: "My Tickets",
      href: APP_ROUTES.employeeTickets,
      icon: ClipboardList,
      available: true,
    },
    {
      label: "Create Ticket",
      href: APP_ROUTES.employeeCreateTicket,
      icon: Plus,
      available: true,
    },
  ],
  agent: [
    {
      label: "Dashboard",
      href: APP_ROUTES.agentDashboard,
      icon: LayoutDashboard,
      available: true,
    },
    {
      label: "All Tickets",
      href: APP_ROUTES.agentTickets,
      icon: ClipboardList,
      available: true,
    },
    {
      label: "My Assignments",
      href: APP_ROUTES.agentAssignments,
      icon: UserRoundCheck,
      available: true,
    },
  ],
  admin: [
    {
      label: "Dashboard",
      href: APP_ROUTES.adminDashboard,
      icon: LayoutDashboard,
      available: true,
    },
    {
      label: "All Tickets",
      href: APP_ROUTES.adminTickets,
      icon: ClipboardList,
      available: true,
    },
    {
      label: "Assigned to Me",
      href: APP_ROUTES.adminAssignedTickets,
      icon: UserRoundCheck,
      available: true,
    },
    {
      label: "Manage Users",
      href: APP_ROUTES.adminUsers,
      icon: Users,
      available: true,
    },
  ],
};
