import type { TicketPriority, TicketStatus } from "@/lib/constants/tickets";
import type { UserRole } from "@/lib/constants/roles";

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface TicketListQuery extends PaginationQuery {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedToMe?: boolean;
  sortBy?: "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority?: TicketPriority;
}

export interface UpdateTicketStatusInput {
  status: TicketStatus;
}

export interface CreateCommentInput {
  content: string;
}

export type UserListQuery = PaginationQuery;

export interface UpdateUserRoleInput {
  role: UserRole;
}
