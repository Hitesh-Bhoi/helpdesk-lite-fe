export const USER_ROLES = {
  EMPLOYEE: "employee",
  AGENT: "agent",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [USER_ROLES.EMPLOYEE]: "Employee",
  [USER_ROLES.AGENT]: "Agent",
  [USER_ROLES.ADMIN]: "Administrator",
};
