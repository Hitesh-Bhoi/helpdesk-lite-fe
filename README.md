# HelpDesk Lite

HelpDesk Lite is a role-based support ticket application for Employees, Agents, and Admins. This repository contains the Next.js frontend. The Express/MongoDB backend is maintained separately in `../server`.

The frontend integrates the existing backend APIs and keeps authorization decisions on the server. It does not implement mock data or fake authentication.

## Features

- Employee, Agent, and Admin login with backend-backed session restoration.
- Employee-only public registration; the backend assigns the Employee role.
- Protected role dashboards with API-backed statistics and recent ticket activity.
- Employee ticket creation, search/filter/sort/pagination, ticket details, comments, and eligible open-ticket deletion.
- Agent and Admin ticket queues, assigned-to-me queues, self-assignment, status updates, details, and comments.
- Admin user listing and confirmed role changes.
- Shared responsive application shell, role navigation, profile dropdown, and logout.
- Shared loading, empty, validation, API error, access-denied, not-found, and unexpected-error UI.

## Technology stack

- Next.js 16 App Router, React 19, TypeScript 5
- Tailwind CSS 4
- Axios for browser-to-Next API requests
- Zod for client validation aligned with backend request schemas
- React Hook Form and `@hookform/resolvers` for ticket/comment forms
- Lucide React icons

## Requirements and installation

Use Node.js 20.9 or newer. Start and configure the backend separately; its MongoDB URI must point to a replica set because ticket deletion, comment creation, and role changes use database transactions.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The frontend starts at `http://localhost:3000`. The local backend defaults to `http://localhost:5000`; see `../server` for its environment configuration and start command.

## Environment variables

| Variable | Required | Purpose | Safe example |
| --- | --- | --- | --- |
| `BACKEND_API_URL` | Yes outside local development | Private backend API base URL used only by Next.js route handlers. Include the backend API prefix. Do not rename it with a `NEXT_PUBLIC_` prefix. | `http://localhost:5000/api` |

Production deployments must set `BACKEND_API_URL` explicitly, for example `https://api.example.com/api`. The frontend returns a service-unavailable response when this setting is missing outside development. Never place credentials, JWTs, or secrets in this variable.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm start` | Start the production server after a build. |
| `npm run lint` | Run ESLint. |

There is no frontend test script in `package.json`.

## Folder structure

```text
app/
  api/backend/[...path]/route.ts   Authenticated same-origin backend proxy
  api/session/[action]/route.ts    Login, signup, profile, and local logout routes
  admin/                           Admin dashboard, tickets, and users
  agent/                           Agent dashboard, tickets, and assigned queue
  employee/                        Employee dashboard, tickets, and create form
  error.tsx, global-error.tsx      App Router error boundaries
  loading.tsx, not-found.tsx       Route loading and 404 fallbacks
features/
  auth/                            Auth context, guards, forms, schemas, service
  dashboard/                       Dashboard panels, hook, and API aggregation
  layout/                          Shared app shell and role navigation
  shared/                          Reusable feedback UI and hooks
  tickets/                         Ticket/comment UI, schemas, and service
  users/                           User administration UI, schema, and service
lib/
  api/                             Axios clients, backend URL, CSRF helper
  constants/                       Roles, routes, priorities, statuses, permissions
  types/                           API, auth, user, ticket, and request contracts
  utils/                           API errors and cross-feature update events
public/                            Static assets
README.md                          Frontend overview and setup
API_INTEGRATION.md                 Backend API contract and frontend call sites
IMPLEMENTATION_PLAN.md             Phase status, permissions, and known dependencies
```

## Application routes

| Access | Route | Purpose |
| --- | --- | --- |
| Public | `/` | Placeholder home page. |
| Public | `/login` | Sign in. |
| Public | `/signup` | Employee registration. |
| Employee | `/employee/dashboard` | Employee ticket metrics and recent tickets. |
| Employee | `/employee/tickets` | Search and manage own tickets. |
| Employee | `/employee/tickets/create` | Create a ticket. |
| Employee | `/employee/tickets/[id]` | Own ticket details and conversation. |
| Agent | `/agent/dashboard` | Ticket queue and assignment metrics. |
| Agent | `/agent/tickets` | Accessible ticket queue. |
| Agent | `/agent/tickets/assigned` | Tickets assigned to the current Agent. |
| Agent | `/agent/tickets/[id]` | Ticket details, assignment/status actions, and conversation. |
| Admin | `/admin/dashboard` | User and ticket metrics. |
| Admin | `/admin/tickets` | All accessible tickets. |
| Admin | `/admin/tickets/assigned` | Tickets assigned to the current Admin. |
| Admin | `/admin/tickets/[id]` | Ticket details, assignment/status actions, and conversation. |
| Admin | `/admin/users` | User listing and role management. |

The profile dropdown shows account information and logout. There is no editable profile page because the backend does not expose profile, password, or avatar update APIs.

## Role permissions

| Capability | Employee | Agent | Admin |
| --- | :---: | :---: | :---: |
| Public signup | Yes; backend assigns Employee | No self-assignment | No self-assignment |
| Create tickets | Yes | No | No |
| List tickets | Own tickets | All tickets | All tickets |
| Read ticket details/comments | Own tickets | All tickets | All tickets |
| Delete tickets | Own open tickets | No | No |
| Assign ticket to self | No | Yes, if unassigned or already assigned to self | Yes, if unassigned or already assigned to self |
| Update ticket status | No | Yes, permitted lifecycle transitions | Yes, permitted lifecycle transitions |
| List users/change roles | No | No | Yes |

The backend authenticates bearer tokens, loads the current database role on each request, and enforces ownership and permissions. Frontend route guards and action visibility improve navigation but are not the security boundary.

## Authentication workflow

1. Public registration sends `name`, `email`, and `password`; the role is omitted and assigned as Employee by the backend.
2. Login is sent to the same-origin Next.js `/api/session/login` route. The route calls backend `POST /api/auth/login`, stores the returned JWT in an HttpOnly, SameSite=Lax cookie (Secure in production), and returns only the user profile to browser code.
3. Authenticated browser API calls use `/api/backend/*`. The Next.js route reads the cookie and forwards the JWT as a Bearer token to the backend.
4. On app initialization, `/api/session/me` calls backend `GET /api/auth/me` and restores the authoritative user/role.
5. HTTP 401 clears the session cookie and routes the browser to login. HTTP 403 is treated as a permission failure and triggers a profile refresh.
6. Logout calls the frontend-only `/api/session/logout` route, which clears the cookie. The backend does not provide token revocation or a logout endpoint.

The JWT is not stored in local storage, session storage, or browser-readable cookies. It is not returned to client JavaScript.

## Error handling

- API errors are mapped to safe user-facing messages; arbitrary backend error text is not displayed.
- The frontend distinguishes validation/request errors, authentication, permissions, missing resources, conflicts, rate limits, server errors, timeouts, and network failures.
- Reusable loading, skeleton, empty, no-results, retry, and access-denied states are used across data-driven screens.
- `app/error.tsx`, `app/global-error.tsx`, `app/loading.tsx`, and `app/not-found.tsx` provide App Router fallbacks.
- Ticket lists and dashboard requests ignore or abort obsolete work. Ticket detail state is cleared when the resource changes or cannot be loaded.
- Form values remain available after recoverable submission failures.

## Known limitations and unsupported functionality

- The backend has no aggregate dashboard endpoint. Dashboard totals use paginated list metadata and multiple requests.
- The backend cannot filter unassigned tickets; exact Agent/Admin unassigned counts are unavailable.
- Ticket statuses are `open`, `in_progress`, and `resolved`; there is no `closed` status.
- Ticket search is title-only. Categories, attachments, and assignment-to-another-agent are not supported.
- Ticket responses provide requester/assignee IDs rather than populated profile names.
- User list API supports pagination only; user search, role filters, and sorting are unavailable.
- The backend has no profile editing, password change, avatar upload, refresh-token, or logout/revocation API.
- The home page remains a placeholder. No approved design file/reference is included in this repository, so exact design comparison is outstanding.
- Frontend lint/build/test/verification commands have not been run in this implementation session.

See [API_INTEGRATION.md](./API_INTEGRATION.md) for endpoint contracts and frontend call sites, and [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) for phase status and backend dependencies.
