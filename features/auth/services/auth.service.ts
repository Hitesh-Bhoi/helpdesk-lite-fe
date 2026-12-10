import { apiClient } from "@/lib/api/client";
import { clearAccessToken, setAccessToken } from "@/lib/api/session";
import { API_ROUTES } from "@/lib/constants/routes";
import type { ApiSuccess } from "@/lib/types/api";
import type { User } from "@/lib/types/user";
import type { LoginInput, SignupInput } from "@/features/auth/schemas/auth.schema";

export interface LoginResult {
  accessToken: string;
  user: User;
}

export const authService = {
  async signup(input: SignupInput): Promise<User> {
    const response = await apiClient.post<ApiSuccess<{ user: User }>>(API_ROUTES.auth.signup, input);
    return response.data.data.user;
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const response = await apiClient.post<ApiSuccess<LoginResult>>(API_ROUTES.auth.login, input);
    setAccessToken(response.data.data.accessToken);
    return response.data.data;
  },

  async me(): Promise<User> {
    const response = await apiClient.get<ApiSuccess<{ user: User }>>(API_ROUTES.auth.me);
    return response.data.data.user;
  },

  logout(): void {
    // The API has no logout or refresh endpoint, so logout clears the browser-held token.
    clearAccessToken();
  },
};
