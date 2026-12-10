import { apiClient } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/constants/routes";
import type {
  ApiMessageSuccess,
  ApiSuccess,
  PaginatedApiSuccess,
} from "@/lib/types/api";
import type { Ticket, TicketComment } from "@/lib/types/ticket";
import type {
  CreateCommentInput,
  CreateTicketInput,
  TicketListQuery,
  UpdateTicketStatusInput,
} from "@/lib/types/requests";
import { ticketIdSchema } from "@/features/tickets/schemas/ticket.schema";

function assertTicketId(ticketId: string) {
  if (!ticketIdSchema.safeParse(ticketId).success)
    throw new Error("Ticket identifier is invalid.");
}

const queryString = (query: object) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
};

export const ticketService = {
  async list(query: TicketListQuery = {}, signal?: AbortSignal) {
    const response = await apiClient.get<PaginatedApiSuccess<Ticket>>(
      `${API_ROUTES.tickets.collection}${queryString(query)}`,
      { signal },
    );
    return response.data;
  },

  async get(ticketId: string, signal?: AbortSignal) {
    assertTicketId(ticketId);
    const response = await apiClient.get<ApiSuccess<{ ticket: Ticket }>>(
      API_ROUTES.tickets.detail(ticketId),
      { signal },
    );
    return response.data.data.ticket;
  },

  async create(input: CreateTicketInput) {
    const response = await apiClient.post<ApiSuccess<{ ticket: Ticket }>>(
      API_ROUTES.tickets.collection,
      input,
    );
    return response.data.data.ticket;
  },

  async delete(ticketId: string) {
    assertTicketId(ticketId);
    const response = await apiClient.delete<ApiMessageSuccess>(
      API_ROUTES.tickets.detail(ticketId),
    );
    return response.data;
  },

  async assignToSelf(ticketId: string) {
    assertTicketId(ticketId);
    const response = await apiClient.patch<ApiSuccess<{ ticket: Ticket }>>(
      API_ROUTES.tickets.assign(ticketId),
      {},
    );
    return response.data.data.ticket;
  },

  async updateStatus(ticketId: string, input: UpdateTicketStatusInput) {
    assertTicketId(ticketId);
    const response = await apiClient.patch<ApiSuccess<{ ticket: Ticket }>>(
      API_ROUTES.tickets.status(ticketId),
      input,
    );
    return response.data.data.ticket;
  },

  async listComments(
    ticketId: string,
    query: { page?: number; limit?: number } = {},
    signal?: AbortSignal,
  ) {
    assertTicketId(ticketId);
    const response = await apiClient.get<PaginatedApiSuccess<TicketComment>>(
      `${API_ROUTES.tickets.comments(ticketId)}${queryString(query)}`,
      { signal },
    );
    return response.data;
  },

  async addComment(ticketId: string, input: CreateCommentInput) {
    assertTicketId(ticketId);
    const response = await apiClient.post<
      ApiSuccess<{ comment: TicketComment }>
    >(API_ROUTES.tickets.comments(ticketId), input);
    return response.data.data.comment;
  },
};
