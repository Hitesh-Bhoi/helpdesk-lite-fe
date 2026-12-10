import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api/backend",
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  // The browser sends the same-origin HttpOnly session cookie; the server proxy adds the Bearer token.
  config.withCredentials = true;
  return config;
});

apiClient.interceptors.response.use((response) => response, (error: unknown) => {
  if (axios.isAxiosError(error) && typeof window !== "undefined") {
    if (error.response?.status === 401) window.dispatchEvent(new Event("helpdesk:unauthorized"));
    if (error.response?.status === 403) window.dispatchEvent(new Event("helpdesk:forbidden"));
  }
  return Promise.reject(error);
});
