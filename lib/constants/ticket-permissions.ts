import { USER_ROLES, type UserRole } from "@/lib/constants/roles";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import type { Ticket } from "@/lib/types/ticket";

const AGENT_ROLES: readonly UserRole[] = [USER_ROLES.AGENT, USER_ROLES.ADMIN];

export function canViewAllTickets(role: UserRole) {
  return AGENT_ROLES.includes(role);
}

export function canAssignTicketToSelf(role: UserRole, ticket: Ticket) {
  return AGENT_ROLES.includes(role) && ticket.assignee === null;
}

export function canUpdateTicketStatus(role: UserRole) {
  return AGENT_ROLES.includes(role);
}

export function canDeleteTicket(role: UserRole, ticket: Ticket) {
  return role === USER_ROLES.EMPLOYEE && ticket.status === TICKET_STATUSES.OPEN;
}
