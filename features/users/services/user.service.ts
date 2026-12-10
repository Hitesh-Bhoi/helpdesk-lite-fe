import { apiClient } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/constants/routes";
import type { ApiSuccess, PaginatedApiSuccess } from "@/lib/types/api";
import type { UserRecord } from "@/lib/types/user";
import type { UserListQuery, UpdateUserRoleInput } from "@/lib/types/requests";
import { userIdSchema } from "@/features/users/schemas/user.schema";

export const userService = {
  async list(query: UserListQuery = {}, signal?: AbortSignal) {
    const params = new URLSearchParams();
    if (query.page !== undefined) params.set("page", String(query.page));
    if (query.limit !== undefined) params.set("limit", String(query.limit));
    const search = params.toString();
    const response = await apiClient.get<PaginatedApiSuccess<UserRecord>>(
      `${API_ROUTES.users.collection}${search ? `?${search}` : ""}`,
      { signal },
    );
    return response.data;
  },

  async updateRole(userId: string, input: UpdateUserRoleInput) {
    if (!userIdSchema.safeParse(userId).success)
      throw new Error("User identifier is invalid.");
    const response = await apiClient.patch<ApiSuccess<{ user: UserRecord }>>(
      API_ROUTES.users.role(userId),
      input,
    );
    return response.data.data.user;
  },
};
