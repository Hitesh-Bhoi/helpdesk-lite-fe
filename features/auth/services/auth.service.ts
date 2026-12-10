import { sessionClient } from "@/lib/api/session";
import type { ApiSuccess } from "@/lib/types/api";
import type { AuthLoginResponse, AuthProfileResponse } from "@/lib/types/auth";
import type { User } from "@/lib/types/user";
import type { LoginInput, SignupInput } from "@/features/auth/schemas/auth.schema";
import { SESSION_ROUTES } from "@/lib/constants/routes";

export const authService = {
  async signup(input: SignupInput): Promise<User> {
    const response = await sessionClient.post<ApiSuccess<{ user: User }>>(SESSION_ROUTES.signup, input);
    return response.data.data.user;
  },

  async login(input: LoginInput): Promise<AuthLoginResponse> {
    const response = await sessionClient.post<ApiSuccess<AuthLoginResponse>>(SESSION_ROUTES.login, input);
    return response.data.data;
  },

  async me(): Promise<User> {
    const response = await sessionClient.get<ApiSuccess<AuthProfileResponse>>(SESSION_ROUTES.me);
    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await sessionClient.post(SESSION_ROUTES.logout);
  },
};
