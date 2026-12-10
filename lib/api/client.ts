import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api/backend",
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use((response) => response, (error: unknown) => {
  if (axios.isAxiosError(error) && typeof window !== "undefined") {
    if (error.response?.status === 401) window.dispatchEvent(new Event("helpdesk:unauthorized"));
    if (error.response?.status === 403) window.dispatchEvent(new Event("helpdesk:forbidden"));
  }
  return Promise.reject(error);
});
