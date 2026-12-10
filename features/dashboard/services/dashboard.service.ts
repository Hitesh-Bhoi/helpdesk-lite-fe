import { apiClient } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/constants/routes";
import type { PaginatedApiSuccess } from "@/lib/types/api";
import type { Ticket, TicketStatus } from "@/lib/types/ticket";

interface TicketQuery { page?: number; limit?: number; status?: TicketStatus; assignedToMe?: boolean; sortBy?: "createdAt" | "updatedAt"; sortOrder?: "asc" | "desc" }

async function ticketPage(query: TicketQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined) params.set(key, String(value));
  const response = await apiClient.get<PaginatedApiSuccess<Ticket>>(`${API_ROUTES.tickets.collection}?${params.toString()}`);
  return response.data;
}

async function userPage() {
  const response = await apiClient.get<PaginatedApiSuccess<{ _id: string }>>(`${API_ROUTES.users.collection}?page=1&limit=1`);
  return response.data.pagination;
}

export interface EmployeeDashboardData {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  recent: Ticket[];
}

export interface AgentDashboardData {
  assigned: number;
  pending: number;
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
      ticketPage({ page: 1, limit: 1, status: "open" }),
      ticketPage({ page: 1, limit: 1, status: "in_progress" }),
      ticketPage({ page: 1, limit: 1, status: "resolved" }),
      ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return { total: all.pagination.totalRecords, open: open.pagination.totalRecords, inProgress: inProgress.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },

  async agent(): Promise<AgentDashboardData> {
    const [assigned, pending, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1, assignedToMe: true }),
      ticketPage({ page: 1, limit: 1, assignedToMe: true, status: "open" }),
      ticketPage({ page: 1, limit: 1, assignedToMe: true, status: "in_progress" }),
      ticketPage({ page: 1, limit: 1, assignedToMe: true, status: "resolved" }),
      ticketPage({ page: 1, limit: 5, assignedToMe: true, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return { assigned: assigned.pagination.totalRecords, pending: pending.pagination.totalRecords, inProgress: inProgress.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },

  async admin(): Promise<AdminDashboardData> {
    const [users, all, open, resolved, recent] = await Promise.all([
      userPage(), ticketPage({ page: 1, limit: 1 }), ticketPage({ page: 1, limit: 1, status: "open" }),
      ticketPage({ page: 1, limit: 1, status: "resolved" }), ticketPage({ page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" }),
    ]);
    return { users: users.totalRecords, tickets: all.pagination.totalRecords, open: open.pagination.totalRecords, resolved: resolved.pagination.totalRecords, recent: recent.data };
  },
};
