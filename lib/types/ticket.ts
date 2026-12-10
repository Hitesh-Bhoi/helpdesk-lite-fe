import type { UserRole } from "@/lib/constants/roles";

export type TicketStatus = "open" | "in_progress" | "resolved";
export type TicketPriority = "low" | "medium" | "high";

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
