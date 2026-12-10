# HelpDesk Lite frontend

HelpDesk Lite is a role-based support ticket application for Employees, Agents, and Admins. This repository contains the Next.js frontend. The Express/MongoDB API is maintained separately in `../server`.

## Technology stack

- Next.js App Router and React
- TypeScript
- Tailwind CSS 4
- Axios for API requests
- Zod for request form validation
- Lucide React icons

## Installation and local development

From this directory:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Run the backend separately from `../server` after configuring its required database and JWT environment values. The backend defaults to port `5000`; the frontend defaults to port `3000`.

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `BACKEND_API_URL` | Private backend API base URL used by Next.js route handlers to reach the API | `http://localhost:5000/api` |

Set the production API origin before deploying. The value must include the API path prefix used by the backend.

## Folder structure

```text
app/                         Next.js routes and same-origin API route handlers
  api/backend/[...path]/     Authenticated backend API proxy
  api/session/[action]/      Login, signup, profile, and local logout handlers
features/
  auth/                      Auth context, forms, schemas, and role guards
  dashboard/                 Role dashboard hooks, data services, and shared panels
  layout/                    Shared application shell and role navigation
  tickets/                   Reusable ticket/comment API service and schemas
  users/                     Reusable user API service and schemas
lib/
  api/                       Central Axios clients for proxied API and session calls
  constants/                 Role, route, ticket status, and priority constants
  types/                     API, auth, request, user, ticket, and comment contracts
  utils/                     Shared API error handling
public/                      Static assets
```

## Authentication workflow

1. Registration sends name, email, and password to the backend. Public signups receive the Employee role; the frontend does not submit a role.
2. Login calls the same-origin Next.js session route. It forwards credentials to the backend, then stores the returned bearer JWT in a `HttpOnly`, `SameSite=Lax` cookie. Client JavaScript cannot read the token.
3. Authenticated API calls go through `/api/backend/*`; the route handler adds the cookie token as a Bearer authorization header when forwarding to the backend.
4. The auth context restores the current user from `/api/session/me`, backed by the backend `/api/auth/me` endpoint. Role guards use that profile role.
5. A 401 clears the frontend session and returns to login. A 403 triggers a profile refresh so changed permissions are reflected. Logout clears the frontend cookie; the backend does not expose a logout endpoint.

## Role-based routes

| Role | Dashboard | Sidebar destinations |
| --- | --- | --- |
| Employee | `/employee/dashboard` | `/employee/tickets`, `/employee/tickets/new` |
| Agent | `/agent/dashboard` | `/agent/tickets`, `/agent/assignments` |
| Admin | `/admin/dashboard` | `/admin/tickets`, `/admin/users` |

Dashboard routes are protected by the corresponding role guard. Backend middleware remains the authority for API permissions; frontend guards only control navigation and page visibility.

## Integrated backend APIs

| Frontend use | Backend endpoint |
| --- | --- |
| Registration | `POST /api/auth/signup` |
| Login | `POST /api/auth/login` |
| Restore profile | `GET /api/auth/me` |
| Ticket totals and recent tickets | `GET /api/tickets` with pagination, status, assignment, and sorting filters |
| Admin user total | `GET /api/users?page=1&limit=1` |

Ticket list responses include pagination metadata used for dashboard totals. Agent dashboard queries use `assignedToMe=true`; Employee results are scoped to the current requester by the backend. Admin user listing requires an Admin role.

## Current scope and follow-up

The dashboard pages show API-driven counts and recent tickets with loading, error, retry, and empty states. Full ticket lists, ticket creation, assignment management, and user-management pages are planned for later implementation. The sidebar links to those planned routes, which are not implemented yet. There is no profile page or backend logout endpoint.
