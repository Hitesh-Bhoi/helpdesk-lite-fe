const ACCESS_TOKEN_KEY = "helpdesk_access_token";

// The API uses bearer access tokens; guard browser storage access during server rendering.
export const getAccessToken = (): string | null =>
  typeof window === "undefined" ? null : window.localStorage.getItem(ACCESS_TOKEN_KEY);

export const setAccessToken = (token: string): void => {
  if (typeof window !== "undefined") window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = (): void => {
  if (typeof window !== "undefined") window.localStorage.removeItem(ACCESS_TOKEN_KEY);
};
