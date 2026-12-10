import { z } from "zod";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/constants/tickets";

export const createTicketSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters long")
      .max(160),
    description: z.string().trim().min(1, "Description is required").max(5000),
    priority: z.enum(TICKET_PRIORITIES).default(TICKET_PRIORITIES.MEDIUM),
  })
  .strict();

export const updateTicketStatusSchema = z
  .object({
    status: z.enum(TICKET_STATUSES),
  })
  .strict();

export const ticketIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ticket ID");

export type CreateTicketFormInput = z.input<typeof createTicketSchema>;
export type CreateTicketFormOutput = z.output<typeof createTicketSchema>;
