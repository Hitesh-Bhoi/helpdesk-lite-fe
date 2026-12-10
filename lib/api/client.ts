import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api/backend",
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

// Parallel failed requests during initialization should trigger one auth refresh/redirect.
const authSignalAt: Record<string, number> = {};
const AUTH_SIGNAL_DEDUPE_MS = 1_500;

function dispatchAuthSignal(name: "unauthorized" | "forbidden") {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - (authSignalAt[name] ?? 0) < AUTH_SIGNAL_DEDUPE_MS) return;
  authSignalAt[name] = now;
  window.dispatchEvent(new Event(`helpdesk:${name}`));
}

apiClient.interceptors.request.use((config) => {
  // The browser sends the same-origin HttpOnly session cookie; the server proxy adds the Bearer token.
  config.withCredentials = true;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && typeof window !== "undefined") {
      if (error.response?.status === 401) dispatchAuthSignal("unauthorized");
      if (error.response?.status === 403) dispatchAuthSignal("forbidden");
    }
    return Promise.reject(error);
  },
);
