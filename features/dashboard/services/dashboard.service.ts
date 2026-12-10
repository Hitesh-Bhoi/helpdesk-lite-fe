import { ticketService } from "@/features/tickets/services/ticket.service";
import { userService } from "@/features/users/services/user.service";
import type { Ticket } from "@/lib/types/ticket";
import type { TicketListQuery } from "@/lib/types/requests";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import { USER_ROLES, type UserRole } from "@/lib/constants/roles";

async function ticketPage(query: TicketListQuery) {
  return ticketService.list(query);
}

export interface EmployeeDashboardData {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  recent: Ticket[];
}

export interface AgentDashboardData {
  total: number;
  unassigned: number | null;
  assigned: number;
  open: number;
  inProgress: number;
  resolved: number;
  recent: Ticket[];
}

export interface AdminDashboardData {
  users: number;
  employees: number | null;
  agents: number | null;
  administrators: number | null;
  tickets: number;
  open: number;
  inProgress: number;
  resolved: number;
  unassigned: number | null;
  closed: number | null;
  recent: Ticket[];
}

const USER_PAGE_SIZE = 100;

async function adminUserRoleTotals() {
  const firstPage = await userService.list({ page: 1, limit: USER_PAGE_SIZE });
  const users = [...firstPage.data];
  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const result = await userService.list({ page, limit: USER_PAGE_SIZE });
    if (result.pagination.totalRecords !== firstPage.pagination.totalRecords) {
      return { total: firstPage.pagination.totalRecords, employees: null, agents: null, administrators: null };
    }
    users.push(...result.data);
  }

  const uniqueUsers = new Set(users.map((user) => user._id));
  if (uniqueUsers.size !== firstPage.pagination.totalRecords) {
    return { total: firstPage.pagination.totalRecords, employees: null, agents: null, administrators: null };
  }
  const counts: Record<UserRole, number> = { [USER_ROLES.EMPLOYEE]: 0, [USER_ROLES.AGENT]: 0, [USER_ROLES.ADMIN]: 0 };
  users.forEach((user) => { counts[user.role] += 1; });
  return { total: firstPage.pagination.totalRecords, employees: counts.employee, agents: counts.agent, administrators: counts.admin };
}

export const dashboardService = {
  async employee(): Promise<EmployeeDashboardData> {
    const [all, open, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1 }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }),
      ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return { total: all.pagination.totalRecords, open: open.pagination.totalRecords, inProgress: inProgress.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },

  async agent(): Promise<AgentDashboardData> {
    const [all, assigned, open, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1 }),
      ticketPage({ page: 1, limit: 1, assignedToMe: true }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }),
      ticketPage({ page: 1, limit: 5, assignedToMe: true, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return {
      total: all.pagination.totalRecords,
      // The API has no unassigned filter, so this exact count is unavailable without an API change.
      unassigned: null,
      assigned: assigned.pagination.totalRecords,
      open: open.pagination.totalRecords,
      inProgress: inProgress.pagination.totalRecords,
      resolved: resolved.pagination.totalRecords,
      recent: recent.data,
    };
  },

  async admin(): Promise<AdminDashboardData> {
    const [users, all, open, inProgress, resolved, recent] = await Promise.all([
      adminUserRoleTotals(), ticketPage({ page: 1, limit: 1 }), ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }), ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }), ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return {
      users: users.total,
      employees: users.employees,
      agents: users.agents,
      administrators: users.administrators,
      tickets: all.pagination.totalRecords,
      unassigned: null,
      open: open.pagination.totalRecords,
      inProgress: inProgress.pagination.totalRecords,
      resolved: resolved.pagination.totalRecords,
      closed: null,
      recent: recent.data,
    };
  },
};
