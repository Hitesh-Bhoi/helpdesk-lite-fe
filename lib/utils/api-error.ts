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
