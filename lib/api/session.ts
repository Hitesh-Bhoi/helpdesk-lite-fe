import axios from "axios";

// Session credentials stay in the HttpOnly cookie managed by the same-origin route handlers.
export const sessionClient = axios.create({
  baseURL: "/api/session",
  headers: { "Content-Type": "application/json" },
});
