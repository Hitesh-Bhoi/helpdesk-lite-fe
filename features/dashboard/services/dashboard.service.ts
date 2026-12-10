import { ticketService } from "@/features/tickets/services/ticket.service";
import { userService } from "@/features/users/services/user.service";
import type { Ticket } from "@/lib/types/ticket";
import type { TicketListQuery } from "@/lib/types/requests";
import { TICKET_STATUSES } from "@/lib/constants/tickets";

async function ticketPage(query: TicketListQuery) {
  return ticketService.list(query);
}

async function userPage() {
  const response = await userService.list({ page: 1, limit: 1 });
  return response.pagination;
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
  tickets: number;
  open: number;
  resolved: number;
  recent: Ticket[];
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
    const [users, all, open, resolved, recent] = await Promise.all([
      userPage(), ticketPage({ page: 1, limit: 1 }), ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED }), ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return { users: users.totalRecords, tickets: all.pagination.totalRecords, open: open.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },
};
