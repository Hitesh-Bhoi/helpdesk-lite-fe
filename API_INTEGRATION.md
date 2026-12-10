# HelpDesk Lite API integration

This reference is based on the current frontend service code and the backend routes, controllers, validations, middleware, and services in `../server`. Backend paths below include the `/api` prefix mounted by Express. The private backend base URL is configured with `BACKEND_API_URL`.

## Request path and response conventions

Browser code does not call the backend origin directly:

- Auth actions use same-origin Next.js routes under `/api/session`.
- Ticket and user service calls use `/api/backend/*`. The Next.js route handler reads the HttpOnly `helpdesk_session` cookie and forwards its JWT as `Authorization: Bearer …`.
- State-changing proxy calls require a same-origin `Origin` or same-origin `Referer`.
- The proxy clears the session cookie when the backend returns 401. An unconfigured/unavailable upstream is returned as 503.

Most backend successes use:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Paginated successes use `data: []` plus:

```json
"pagination": {
  "page": 1,
  "limit": 10,
  "totalRecords": 0,
  "totalPages": 0,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

API failures use `{ "success": false, "message": "..." }`. The frontend maps errors to safe messages instead of rendering backend error strings.

## Authentication APIs

### Register

| Field | Details |
| --- | --- |
| Backend endpoint | `POST /api/auth/signup` |
| Frontend route | `POST /api/session/signup` (Next.js proxy) |
| Purpose | Create a public Employee account. The role is assigned by the backend; clients cannot provide a role. |
| Authentication / roles | Public; rate limited. |
| Request payload | `{ "name": string, "email": string, "password": string }` |
| Validation | Strict body; name is trimmed and 2–100 characters; email is normalized and max 254 characters; password is at least 8 characters, includes lower/uppercase/digit, and is at most 72 UTF-8 bytes. |
| Success | HTTP 201, `{ success: true, message, data: { user } }`; user has `id`, `name`, `email`, `role`, `createdAt`, `updatedAt`. |
| Errors | 400 invalid body; 409 duplicate email; 413 oversized body; 429 auth rate limit; 500 internal error; 503 frontend proxy cannot reach/configure backend. Backend validation uses 400, not 422. |
| Frontend service | `authService.signup` in `features/auth/services/auth.service.ts` |
| Frontend UI | `features/auth/components/RegistrationForm.tsx`, `/signup` |

### Login

| Field | Details |
| --- | --- |
| Backend endpoint | `POST /api/auth/login` |
| Frontend route | `POST /api/session/login` (Next.js proxy) |
| Purpose | Verify credentials and issue an access token. |
| Authentication / roles | Public; rate limited. |
| Request payload | `{ "email": string, "password": string }`; strict body, normalized email, password 1–72 UTF-8 bytes. |
| Backend success | HTTP 200, `{ success: true, message, data: { accessToken, user } }`. |
| Browser-visible success | The Next.js route stores `accessToken` in the HttpOnly cookie and returns `{ success: true, message, data: { user } }`; browser code does not receive the token. |
| Errors | 400 invalid body; 401 invalid credentials; 429 auth rate limit; 500 internal error; 503 frontend proxy cannot reach/configure backend. |
| Frontend service | `authService.login` in `features/auth/services/auth.service.ts` |
| Frontend UI | `features/auth/components/LoginForm.tsx`, `/login`; successful role redirects are handled by `features/auth/AuthProvider.tsx`. |

### Read current profile

| Field | Details |
| --- | --- |
| Backend endpoint | `GET /api/auth/me` |
| Frontend route | `GET /api/session/me` (Next.js session handler forwards the cookie token as Bearer auth) |
| Purpose | Restore the authenticated profile and authoritative role. |
| Authentication / roles | Bearer JWT; all authenticated roles. |
| Request | No body or query parameters. |
| Success | HTTP 200, `{ success: true, message, data: { user } }`; `user` contains `id`, `name`, `email`, `role`, `createdAt`, and `updatedAt`. |
| Errors | 401 missing/invalid/expired token; 500 internal error; 503 frontend proxy cannot reach/configure backend. A 401 clears the cookie. |
| Frontend service | `authService.me` in `features/auth/services/auth.service.ts` |
| Frontend UI | `features/auth/AuthProvider.tsx`, used by protected pages and the profile dropdown. |

### Frontend-only logout

`POST /api/session/logout` clears the frontend HttpOnly cookie and returns `{ success: true, message }`. The backend has no logout/revocation endpoint; this action does not revoke an already-issued JWT server-side. It is called by `authService.logout` from the shared profile dropdown.

## Ticket APIs

Ticket status values are `open`, `in_progress`, and `resolved`; priorities are `low`, `medium`, and `high`. New tickets start `open` and default to `medium`. There is no `closed` status, category, or attachment field.

### List tickets

| Field | Details |
| --- | --- |
| Endpoint | `GET /api/tickets` |
| Purpose | Paginated ticket queue; also supplies dashboard counts and recent activity using `pagination.totalRecords`. |
| Authentication / roles | Bearer JWT; Employee, Agent, Admin. Employee results are scoped to the authenticated requester in the backend. |
| Query parameters | `page` (default 1), `limit` (default 10, max 100), `search` (title text search, 1–100 chars), `status` (`open\|in_progress\|resolved`), `priority` (`low\|medium\|high`), `assignedToMe` (`true\|false`), `sortBy` (`createdAt\|updatedAt`), `sortOrder` (`asc\|desc`). Default sort is `createdAt` descending. The maximum page offset is 1,000,000 records. |
| Assignment behavior | `assignedToMe=true` filters to the authenticated Agent/Admin. An Employee making this query receives 403. `false` is accepted but does not add an assignment filter. There is no unassigned-only filter. |
| Success | HTTP 200, `{ success: true, message, data: Ticket[], pagination }`. A ticket has `_id`, `title`, `description`, `priority`, `status`, `requester`, `assignee`, `createdAt`, `updatedAt`; requester/assignee are IDs, with `assignee` nullable. |
| Errors | 400 invalid/unknown query or bounds; 401 missing/invalid/expired token; 403 Employee assignment-list query; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.list` in `features/tickets/services/ticket.service.ts`; dashboard aggregations in `features/dashboard/services/dashboard.service.ts`. |
| Frontend pages/components | Employee `/employee/tickets`; Agent `/agent/tickets` and `/agent/tickets/assigned`; Admin `/admin/tickets` and `/admin/tickets/assigned`; all three dashboards. Shared UI is in `features/tickets/components/TicketQueue.tsx`, `TicketFilters.tsx`, `TicketTable.tsx`, and `TicketPagination.tsx`. |

### Create ticket

| Field | Details |
| --- | --- |
| Endpoint | `POST /api/tickets` |
| Purpose | Create a ticket for the authenticated Employee. Requester, assignee, and status cannot be mass assigned. |
| Authentication / roles | Bearer JWT; Employee only. |
| Request payload | `{ "title": string, "description": string, "priority"?: "low"\|"medium"\|"high" }`; strict body. Title is trimmed, 3–160 characters; description is trimmed, 1–5,000; priority defaults to `medium`. |
| Success | HTTP 201, `{ success: true, message, data: { ticket } }`. Initial status is `open`, requester is the current user, assignee is `null`. |
| Errors | 400 validation/unknown fields; 401 unauthenticated; 403 wrong role; 413 oversized body; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.create` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | `/employee/tickets/create`, `app/employee/tickets/create/page.tsx` |

### Read ticket details

| Field | Details |
| --- | --- |
| Endpoint | `GET /api/tickets/:ticketId` |
| Purpose | Read one ticket. |
| Authentication / roles | Bearer JWT; Employee, Agent, Admin. Employee must own the ticket; Agents/Admins may read any ticket. |
| Path parameter | `ticketId`: 24-character hexadecimal MongoDB ObjectId. |
| Success | HTTP 200, `{ success: true, message, data: { ticket } }`. Requester and assignee are IDs and are not populated with user names. |
| Errors | 400 invalid ID; 401 unauthenticated; 403 role denial; 404 missing ticket or Employee does not own it; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.get` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | `/employee/tickets/[id]`, `/agent/tickets/[id]`, `/admin/tickets/[id]`; shared detail/conversation components in `features/tickets/components/TicketDetails.tsx` and `TicketInformation.tsx`. |

### Delete ticket

| Field | Details |
| --- | --- |
| Endpoint | `DELETE /api/tickets/:ticketId` |
| Purpose | Delete a ticket and its comments transactionally. |
| Authentication / roles | Bearer JWT; Employee only. Backend requires that the ticket belongs to the Employee and has `open` status. |
| Request | No body; 24-character hexadecimal `ticketId` path parameter. |
| Success | HTTP 200, `{ success: true, message: "Ticket deleted successfully" }` (no `data` property). |
| Errors | 400 invalid ID; 401 unauthenticated; 403 wrong role; 404 ticket is missing, not owned, or not open; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.delete` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | Employee My Tickets and employee ticket details; `features/tickets/components/DeleteTicketDialog.tsx`. |

### Assign ticket to current user

| Field | Details |
| --- | --- |
| Endpoint | `PATCH /api/tickets/:ticketId/assign` |
| Purpose | Atomically assign an unassigned ticket to the authenticated Agent/Admin. No client-supplied assignee is accepted. |
| Authentication / roles | Bearer JWT; Agent or Admin. |
| Request | Empty JSON object `{}`; 24-character hexadecimal `ticketId` path parameter. |
| Success | HTTP 200, `{ success: true, message, data: { ticket } }`. Re-assigning to the same current user is accepted. |
| Errors | 400 invalid path/body; 401 unauthenticated; 403 wrong role; 404 ticket missing; 409 ticket assigned to another user; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.assignToSelf` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | Agent/Admin ticket queues and details; shared actions in `TicketQueue.tsx`, `TicketTable.tsx`, and `TicketDetails.tsx`. |

### Update ticket status

| Field | Details |
| --- | --- |
| Endpoint | `PATCH /api/tickets/:ticketId/status` |
| Purpose | Advance a ticket through the backend status lifecycle. |
| Authentication / roles | Bearer JWT; Agent or Admin. |
| Request payload | `{ "status": "open"\|"in_progress"\|"resolved" }`; strict body. |
| Allowed transitions | `open → in_progress → resolved`. Repeating the current status is accepted. Other transitions return 409. |
| Success | HTTP 200, `{ success: true, message, data: { ticket } }`. |
| Errors | 400 invalid ID/status/body; 401 unauthenticated; 403 wrong role; 404 ticket missing; 409 invalid/concurrent transition; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.updateStatus` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | Agent/Admin ticket details; `features/tickets/components/TicketStatusControl.tsx`. |

### List ticket comments

| Field | Details |
| --- | --- |
| Endpoint | `GET /api/tickets/:ticketId/comments` |
| Purpose | Read a ticket conversation in chronological, paginated order. |
| Authentication / roles | Bearer JWT; Employee, Agent, Admin. Employee must own the parent ticket. |
| Query parameters | `page` (default 1), `limit` (default 10, max 100); same maximum offset bound as ticket listing. |
| Success | HTTP 200, `{ success: true, message, data: Comment[], pagination }`. A comment has `_id`, `ticket`, populated `author` (`_id`, `name`, `email`, `role`), `content`, `createdAt`, `updatedAt`. |
| Errors | 400 invalid ID/query; 401 unauthenticated; 403 role denial; 404 ticket missing or inaccessible to Employee; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.listComments` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | Shared `TicketDetails.tsx` and `features/tickets/components/CommentList.tsx` for Employee, Agent, and Admin details routes. |

### Add ticket comment

| Field | Details |
| --- | --- |
| Endpoint | `POST /api/tickets/:ticketId/comments` |
| Purpose | Add a comment; author identity is derived from the authenticated user. |
| Authentication / roles | Bearer JWT; Employee, Agent, Admin. Employee must own the parent ticket. |
| Request payload | `{ "content": string }`; strict body, trimmed, 1–5,000 characters. Ticket and author fields are not accepted from the client. |
| Success | HTTP 201, `{ success: true, message, data: { comment } }`; created comment response includes populated author data. |
| Errors | 400 invalid ID/body; 401 unauthenticated; 403 role denial; 404 ticket missing or inaccessible to Employee; 413 oversized body; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `ticketService.addComment` in `features/tickets/services/ticket.service.ts` |
| Frontend UI | Shared `features/tickets/components/CommentForm.tsx` in Employee, Agent, and Admin ticket details. |

## User administration APIs

### List users

| Field | Details |
| --- | --- |
| Endpoint | `GET /api/users` |
| Purpose | List safe user records for the Admin UI and compute Admin dashboard role totals across pages. |
| Authentication / roles | Bearer JWT; Admin only. |
| Query parameters | `page` (default 1), `limit` (default 10, max 100); maximum offset is 1,000,000 records. No search, role filter, or sort parameters are supported. |
| Success | HTTP 200, `{ success: true, message, data: UserRecord[], pagination }`. Each safe record contains `_id`, `name`, `email`, `role`, `createdAt`, `updatedAt`; password hashes are excluded. |
| Errors | 400 invalid/unknown query; 401 unauthenticated; 403 non-Admin; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `userService.list` in `features/users/services/user.service.ts` |
| Frontend UI | `/admin/users`, `features/users/components/UserManagement.tsx`; Admin dashboard role totals use the same endpoint. |

### Update user role

| Field | Details |
| --- | --- |
| Endpoint | `PATCH /api/users/:userId/role` |
| Purpose | Change the target user's role. The backend rechecks that the actor is still an Admin inside the transaction and protects the final Admin. |
| Authentication / roles | Bearer JWT; Admin only. |
| Path parameter | `userId`: 24-character hexadecimal MongoDB ObjectId. |
| Request payload | `{ "role": "employee"\|"agent"\|"admin" }`; strict body. |
| Success | HTTP 200, `{ success: true, message, data: { user } }`; safe user profile fields only. |
| Errors | 400 invalid ID/body; 401 unauthenticated; 403 actor is not currently an Admin; 404 target missing; 409 final Admin protection or concurrent conflict; 500 internal error; 503 frontend proxy unavailable. |
| Frontend service | `userService.updateRole` in `features/users/services/user.service.ts` |
| Frontend UI | `/admin/users`, `features/users/components/UserManagement.tsx` and `UserRoleChangeDialog.tsx`. |

## Backend health route

`GET /api/health` is a public backend endpoint returning `{ success: true, message }`. It is **not called by the current frontend**, despite a route constant existing in `lib/constants/routes.ts`.

## Error status summary

| Status | Backend/frontend meaning |
| --- | --- |
| 400 | Strict Zod validation, malformed input, invalid query, or invalid path ID. |
| 401 | Missing, invalid, or expired JWT; login returns this for invalid credentials. |
| 403 | Authenticated user lacks a route role or resource-level permission. |
| 404 | Missing resource; Employee access to another user's ticket is intentionally indistinguishable from missing. |
| 409 | Duplicate signup email, assignment race, invalid status transition, final Admin protection, or concurrent update. |
| 413 | Backend JSON body limit (10 KB) exceeded. |
| 422 | Not used by the current backend validation middleware; validation errors return 400. |
| 429 | Auth endpoint rate limit (10 attempts per IP in a 15-minute window). |
| 500 | Internal server failure. The backend error middleware does not return internal exception details in production. |
| 503 | Next.js proxy cannot reach the backend or `BACKEND_API_URL` is missing. |

All documented frontend service call sites are in `features/auth/services/auth.service.ts`, `features/tickets/services/ticket.service.ts`, `features/users/services/user.service.ts`, and `features/dashboard/services/dashboard.service.ts`.
