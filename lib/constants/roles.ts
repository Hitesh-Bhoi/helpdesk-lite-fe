export const USER_ROLES = {
  EMPLOYEE: "employee",
  AGENT: "agent",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
