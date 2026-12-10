import axios from "axios";
import type { ApiFailure } from "@/lib/types/api";

export interface ApiErrorOptions {
  /** Supplies a safe, action-specific message for an expected 401 (for example, invalid login credentials). */
  unauthorizedMessage?: string;
  /** Supplies a safe, action-specific message for an expected 409 (for example, a duplicate email). */
  conflictMessage?: string;
}

/** Converts transport failures into safe messages; backend-provided text is never rendered directly. */
export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
  options: ApiErrorOptions = {},
): string => {
  if (!axios.isAxiosError<ApiFailure>(error)) return fallback;
  const status = error.response?.status;
  if (!error.response) {
    return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
      ? "The request took too long. Check your connection and try again."
      : "Unable to reach the service. Check your connection and try again.";
  }
  switch (status) {
    case 400:
      return "Some of the submitted information is invalid. Review it and try again.";
    case 401:
      return (
        options.unauthorizedMessage ??
        "Your session has expired or is invalid. Sign in again to continue."
      );
    case 403:
      return "You don’t have permission to complete this action.";
    case 404:
      return "The requested item could not be found. It may have been removed.";
    case 409:
      return (
        options.conflictMessage ??
        "This action conflicts with a recent change. Refresh the information and try again."
      );
    case 422:
      return "Some of the submitted information could not be accepted. Review it and try again.";
    case 429:
      return "Too many requests were made. Wait a moment and try again.";
    case 500:
      return "The service encountered an error. Please try again shortly.";
    case 503:
      return "The service is temporarily unavailable. Please try again shortly.";
    default:
      if (status && status >= 500)
        return "The service could not complete your request. Please try again shortly.";
      return fallback;
  }
};

export const getTicketDeleteErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    switch (error.response?.status) {
      case 403:
        return "You are not allowed to delete this ticket.";
      case 404:
        return "This ticket was not found or is no longer eligible for deletion. Refresh the ticket list and try again.";
      case 409:
        return "The ticket changed and can no longer be deleted. Refresh the ticket and try again.";
    }
  }
  return getApiErrorMessage(
    error,
    "The ticket could not be deleted. Please try again.",
  );
};

export const getTicketStatusErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    switch (error.response?.status) {
      case 403:
        return "You are not authorized to update this ticket's status.";
      case 404:
        return "This ticket is no longer available. Refresh the ticket list.";
      case 409:
        return "The ticket status changed before your update completed. The latest status has been loaded.";
    }
  }
  return getApiErrorMessage(error, "The ticket status could not be updated.");
};
