import axios from "axios";
import type { ApiFailure } from "@/lib/types/api";

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError<ApiFailure>(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (!error.response) return "Unable to reach the server. Check your connection and try again.";
    if (error.response.status >= 500) return "The server could not complete your request. Please try again shortly.";
    return fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export const getTicketDeleteErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiFailure>(error)) {
    switch (error.response?.status) {
      case 403: return "You are not allowed to delete this ticket.";
      case 404: return "This ticket was not found or is no longer eligible for deletion. Refresh the ticket list and try again.";
      case 409: return "The ticket changed and can no longer be deleted. Refresh the ticket and try again.";
      default: return getApiErrorMessage(error, "The ticket could not be deleted. Please try again.");
    }
  }
  return getApiErrorMessage(error, "The ticket could not be deleted. Please try again.");
};

export const getTicketStatusErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiFailure>(error)) {
    switch (error.response?.status) {
      case 403: return "You are not authorized to update this ticket's status.";
      case 404: return "This ticket is no longer available. Refresh the ticket list.";
      case 409: return "The ticket status changed before your update completed. The latest status has been loaded.";
      default: return getApiErrorMessage(error, "The ticket status could not be updated.");
    }
  }
  return getApiErrorMessage(error, "The ticket status could not be updated.");
};
