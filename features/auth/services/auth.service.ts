import { sessionClient } from "@/lib/api/session";
import type { ApiSuccess } from "@/lib/types/api";
import type { AuthLoginResponse, AuthProfileResponse } from "@/lib/types/auth";
import type { User } from "@/lib/types/user";
import type {
  LoginInput,
  SignupInput,
} from "@/features/auth/schemas/auth.schema";
import { SESSION_ROUTES } from "@/lib/constants/routes";

// This service provides methods for handling authentication-related API calls, including user signup, login, fetching the current user's profile, and logout. It uses the sessionClient to make HTTP requests to the backend API endpoints defined in SESSION_ROUTES. The service methods return typed responses, ensuring that the data returned from the API is correctly structured and can be used safely within the application.
export const authService = {
  async signup(input: SignupInput): Promise<User> {
    const response = await sessionClient.post<ApiSuccess<{ user: User }>>(
      SESSION_ROUTES.signup,
      input,
    );
    return response.data.data.user;
  },

  async login(input: LoginInput): Promise<AuthLoginResponse> {
    const response = await sessionClient.post<ApiSuccess<AuthLoginResponse>>(
      SESSION_ROUTES.login,
      input,
    );
    return response.data.data;
  },

  async me(): Promise<User> {
    const response = await sessionClient.get<ApiSuccess<AuthProfileResponse>>(
      SESSION_ROUTES.me,
    );
    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await sessionClient.post(SESSION_ROUTES.logout);
  },
};
