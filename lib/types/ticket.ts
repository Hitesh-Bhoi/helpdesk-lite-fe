import type { UserRole } from "@/lib/constants/roles";
import type { TicketPriority, TicketStatus } from "@/lib/constants/tickets";

export type { TicketPriority, TicketStatus } from "@/lib/constants/tickets";

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  requester: string;
  assignee: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommentAuthor {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface TicketComment {
  _id: string;
  ticket: string;
  author: CommentAuthor | string;
  content: string;
  createdAt: string;
  updatedAt: string;
}
