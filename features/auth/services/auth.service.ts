import { sessionClient } from "@/lib/api/session";
import type { ApiSuccess } from "@/lib/types/api";
import type { User } from "@/lib/types/user";
import type { LoginInput, SignupInput } from "@/features/auth/schemas/auth.schema";

export interface LoginResult {
  user: User;
}

export const authService = {
  async signup(input: SignupInput): Promise<User> {
    const response = await sessionClient.post<ApiSuccess<{ user: User }>>("/signup", input);
    return response.data.data.user;
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const response = await sessionClient.post<ApiSuccess<LoginResult>>("/login", input);
    return response.data.data;
  },

  async me(): Promise<User> {
    const response = await sessionClient.get<ApiSuccess<{ user: User }>>("/me");
    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await sessionClient.post("/logout");
  },
};
