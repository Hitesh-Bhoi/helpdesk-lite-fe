/** Resolve the private backend base URL only in server-side route handlers. */
export function getBackendApiBaseUrl(): string {
  const configuredUrl =
    process.env.BACKEND_API_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:5000/api" : "");
  return configuredUrl.replace(/\/+$/, "");
}
