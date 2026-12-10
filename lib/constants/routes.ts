export const API_ROUTES = {
  auth: {
    signup: "/auth/signup",
    login: "/auth/login",
    me: "/auth/me",
  },
  tickets: {
    collection: "/tickets",
    comments: (ticketId: string) => `/tickets/${ticketId}/comments`,
    assign: (ticketId: string) => `/tickets/${ticketId}/assign`,
    status: (ticketId: string) => `/tickets/${ticketId}/status`,
    detail: (ticketId: string) => `/tickets/${ticketId}`,
  },
  users: {
    collection: "/users",
    role: (userId: string) => `/users/${userId}/role`,
  },
  health: "/health",
} as const;

export const SESSION_ROUTES = {
  signup: "/signup",
  login: "/login",
  me: "/me",
  logout: "/logout",
} as const;

export const APP_ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  employeeDashboard: "/employee/dashboard",
  employeeTickets: "/employee/tickets",
  employeeCreateTicket: "/employee/tickets/create",
  agentDashboard: "/agent/dashboard",
  agentTickets: "/agent/tickets",
  agentAssignments: "/agent/tickets/assigned",
  adminDashboard: "/admin/dashboard",
  adminTickets: "/admin/tickets",
  adminAssignedTickets: "/admin/tickets/assigned",
  adminUsers: "/admin/users",
} as const;

export const ROLE_DASHBOARD_ROUTES = {
  employee: APP_ROUTES.employeeDashboard,
  agent: APP_ROUTES.agentDashboard,
  admin: APP_ROUTES.adminDashboard,
} as const;
