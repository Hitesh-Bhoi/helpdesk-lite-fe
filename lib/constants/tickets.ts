export const TICKET_STATUSES = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
} as const;

export type TicketStatus =
  (typeof TICKET_STATUSES)[keyof typeof TICKET_STATUSES];

export const TICKET_STATUS_TRANSITIONS: Record<
  TicketStatus,
  readonly TicketStatus[]
> = {
  [TICKET_STATUSES.OPEN]: [TICKET_STATUSES.IN_PROGRESS],
  [TICKET_STATUSES.IN_PROGRESS]: [TICKET_STATUSES.RESOLVED],
  [TICKET_STATUSES.RESOLVED]: [],
};

export const TICKET_PRIORITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export type TicketPriority =
  (typeof TICKET_PRIORITIES)[keyof typeof TICKET_PRIORITIES];
