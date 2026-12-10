import { ticketService } from "@/features/tickets/services/ticket.service";
import { userService } from "@/features/users/services/user.service";
import type { Ticket } from "@/lib/types/ticket";
import type { TicketListQuery } from "@/lib/types/requests";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import { USER_ROLES, type UserRole } from "@/lib/constants/roles";

// This function fetches a list of tickets based on the provided query parameters. It uses the ticketService to retrieve the ticket data from the backend API. The function accepts an optional AbortSignal to allow for request cancellation if needed.
async function ticketPage(query: TicketListQuery, signal?: AbortSignal) {
  return ticketService.list(query, signal);
}

// This service provides methods to fetch dashboard data for different user roles (employee, agent, admin). It retrieves ticket statistics and recent tickets for employees and agents, and user role totals along with ticket statistics for admins. The service uses the ticketService and userService to fetch the necessary data from the backend API.
export interface EmployeeDashboardData {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  recent: Ticket[];
}

// This interface defines the structure of the dashboard data for agents. It includes the total number of tickets, counts of unassigned and assigned tickets, counts of tickets in different statuses (open, in progress, resolved), and a list of recent tickets assigned to the agent. The unassigned count is nullable because the API does not provide an exact count for unassigned tickets without changes to the API.
export interface AgentDashboardData {
  total: number;
  unassigned: number | null;
  assigned: number;
  open: number;
  inProgress: number;
  resolved: number;
  recent: Ticket[];
}

// This interface defines the structure of the dashboard data for administrators. It includes counts of users by role (employees, agents, administrators), total tickets, counts of tickets in different statuses (open, in progress, resolved), and a list of recent tickets. Some counts are nullable because the API may not provide exact counts for certain categories without changes to the API.
export interface AdminDashboardData {
  users: number;
  employees: number | null;
  agents: number | null;
  administrators: number | null;
  tickets: number;
  open: number;
  inProgress: number;
  resolved: number;
  unassigned: number | null;
  closed: number | null;
  recent: Ticket[];
}

// This constant defines the page size for fetching user data in batches when calculating user role totals for the admin dashboard. It is used to limit the number of users retrieved in each API request to avoid overwhelming the server and to handle pagination effectively.
const USER_PAGE_SIZE = 100;

// This function calculates the total number of users by role (employees, agents, administrators) for the admin dashboard. It fetches user data in batches using the userService and aggregates the counts based on user roles. The function handles pagination and ensures that all users are accounted for, returning null for role counts if the exact count cannot be determined due to API limitations or inconsistencies in the data.
async function adminUserRoleTotals(signal: AbortSignal) {
  const firstPage = await userService.list(
    { page: 1, limit: USER_PAGE_SIZE },
    signal,
  );
  const users = [...firstPage.data];
  const pagesPerBatch = 4;
  for (
    let startPage = 2;
    startPage <= firstPage.pagination.totalPages;
    startPage += pagesPerBatch
  ) {
    const pageNumbers = Array.from(
      {
        length: Math.min(
          pagesPerBatch,
          firstPage.pagination.totalPages - startPage + 1,
        ),
      },
      (_, index) => startPage + index,
    );
    const results = await Promise.all(
      pageNumbers.map((page) =>
        userService.list({ page, limit: USER_PAGE_SIZE }, signal),
      ),
    );
    for (const result of results) {
      if (
        result.pagination.totalRecords !== firstPage.pagination.totalRecords
      ) {
        return {
          total: firstPage.pagination.totalRecords,
          employees: null,
          agents: null,
          administrators: null,
        };
      }
      users.push(...result.data);
    }
  }

  const uniqueUsers = new Set(users.map((user) => user._id));
  if (uniqueUsers.size !== firstPage.pagination.totalRecords) {
    return {
      total: firstPage.pagination.totalRecords,
      employees: null,
      agents: null,
      administrators: null,
    };
  }
  const counts: Record<UserRole, number> = {
    [USER_ROLES.EMPLOYEE]: 0,
    [USER_ROLES.AGENT]: 0,
    [USER_ROLES.ADMIN]: 0,
  };
  users.forEach((user) => {
    counts[user.role] += 1;
  });
  return {
    total: firstPage.pagination.totalRecords,
    employees: counts.employee,
    agents: counts.agent,
    administrators: counts.admin,
  };
}

// This object contains methods to fetch dashboard data for different user roles (employee, agent, admin).
export const dashboardService = {
  async employee(signal: AbortSignal): Promise<EmployeeDashboardData> {
    const [all, open, inProgress, resolved, recent] = await Promise.all([
      ticketPage({ page: 1, limit: 1 }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
      ticketPage(
        { page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS },
        signal,
      ),
      ticketPage(
        { page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED },
        signal,
      ),
      ticketPage(
        { page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" },
        signal,
      ),
    ]);
    return {
      total: all.pagination.totalRecords,
      open: open.pagination.totalRecords,
      inProgress: inProgress.pagination.totalRecords,
      resolved: resolved.pagination.totalRecords,
      recent: recent.data,
    };
  },

  async agent(signal: AbortSignal): Promise<AgentDashboardData> {
    const [all, assigned, open, inProgress, resolved, recent] =
      await Promise.all([
        ticketPage({ page: 1, limit: 1 }, signal),
        ticketPage({ page: 1, limit: 1, assignedToMe: true }, signal),
        ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
        ticketPage(
          { page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS },
          signal,
        ),
        ticketPage(
          { page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED },
          signal,
        ),
        ticketPage(
          {
            page: 1,
            limit: 5,
            assignedToMe: true,
            sortBy: "updatedAt",
            sortOrder: "desc",
          },
          signal,
        ),
      ]);
    return {
      total: all.pagination.totalRecords,
      // The API has no unassigned filter, so this exact count is unavailable without an API change.
      unassigned: null,
      assigned: assigned.pagination.totalRecords,
      open: open.pagination.totalRecords,
      inProgress: inProgress.pagination.totalRecords,
      resolved: resolved.pagination.totalRecords,
      recent: recent.data,
    };
  },

  async admin(signal: AbortSignal): Promise<AdminDashboardData> {
    const [users, all, open, inProgress, resolved, recent] = await Promise.all([
      adminUserRoleTotals(signal),
      ticketPage({ page: 1, limit: 1 }, signal),
      ticketPage({ page: 1, limit: 1, status: TICKET_STATUSES.OPEN }, signal),
      ticketPage(
        { page: 1, limit: 1, status: TICKET_STATUSES.IN_PROGRESS },
        signal,
      ),
      ticketPage(
        { page: 1, limit: 1, status: TICKET_STATUSES.RESOLVED },
        signal,
      ),
      ticketPage(
        { page: 1, limit: 5, sortBy: "updatedAt", sortOrder: "desc" },
        signal,
      ),
    ]);
    return {
      users: users.total,
      employees: users.employees,
      agents: users.agents,
      administrators: users.administrators,
      tickets: all.pagination.totalRecords,
      unassigned: null,
      open: open.pagination.totalRecords,
      inProgress: inProgress.pagination.totalRecords,
      resolved: resolved.pagination.totalRecords,
      closed: null,
      recent: recent.data,
    };
  },
};
