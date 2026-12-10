import { ticketService } from "@/features/tickets/services/ticket.service";
import { userService } from "@/features/users/services/user.service";
import type { Ticket } from "@/lib/types/ticket";
import type { TicketListQuery } from "@/lib/types/requests";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import { USER_ROLES, type UserRole } from "@/lib/constants/roles";

async function ticketPage(query: TicketListQuery, signal?: AbortSignal) {
  return ticketService.list(query, signal);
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

async function adminUserRoleTotals(signal: AbortSignal) {
  const firstPage = await userService.list({ page: 1, limit: USER_PAGE_SIZE }, signal);
  const users = [...firstPage.data];
  const pagesPerBatch = 4;
  for (let startPage = 2; startPage <= firstPage.pagination.totalPages; startPage += pagesPerBatch) {
    const pageNumbers = Array.from({ length: Math.min(pagesPerBatch, firstPage.pagination.totalPages - startPage + 1) }, (_, index) => startPage + index);
    const results = await Promise.all(pageNumbers.map((page) => userService.list({ page, limit: USER_PAGE_SIZE }, signal)));
    for (const result of results) {
      if (result.pagination.totalRecords !== firstPage.pagination.totalRecords) {
        return { total: firstPage.pagination.totalRecords, employees: null, agents: null, administrators: null };
      }
      users.push(...result.data);
    }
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
  async employee(signal: AbortSignal): Promise<EmployeeDashboardData> {
    const [all, open, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1 }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }, signal),
      ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }, signal),
    ]);
    return { total: all.pagination.totalRecords, open: open.pagination.totalRecords, inProgress: inProgress.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },

  async agent(signal: AbortSignal): Promise<AgentDashboardData> {
    const [all, assigned, open, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1 }, signal),
      ticketPage({ page: 1, limit: 1, assignedToMe: true }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }, signal),
      ticketPage({ page: 1, limit: 5, assignedToMe: true, sortBy: "updatedAt", sortOrder: "desc" }, signal),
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

  async admin(signal: AbortSignal): Promise<AdminDashboardData> {
    const [users, all, open, inProgress, resolved, recent] = await Promise.all([
      adminUserRoleTotals(signal), ticketPage({ page: 1, limit: 1 }, signal), ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS }, signal), ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }, signal), ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }, signal),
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
