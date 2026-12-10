# HelpDesk Lite — Analysis and implementation plan

## 1. Scope and evidence

This document records the current frontend and backend implementation as inspected in the repositories. Backend code is under `../server`; this plan does not change backend functionality.

The frontend repository contains no Figma URL, design export, approved mockup, or design specification. The current UI uses a solid navy, teal, white, and pale-gray palette with Geist typography, Tailwind utility classes, and Lucide icons. This is the implemented visual direction, but it cannot be verified against an approved design until that source is supplied.

## 2. Frontend analysis

### Structure

```text
app/                                  Next.js App Router routes and layouts
  api/session/[action]/route.ts       Same-origin auth/session routes
  api/backend/[...path]/route.ts      Bearer-token API proxy
  login/page.tsx, signup/page.tsx     Public auth routes
  {employee,agent,admin}/dashboard/   Role dashboard routes
features/
  auth/                               Auth context, guards, forms, schemas, service
  dashboard/                          Dashboard service and shared dashboard panels
  layout/                             Shared shell, role navigation, sidebar, topbar
  tickets/                            Ticket/comment API service and validation schemas
  users/                              User API service and role validation schema
lib/
  api/                                Axios API/session clients and interceptors
  constants/                          Roles, routes, ticket priorities and statuses
  types/                              API, auth, request, user, ticket and comment contracts
  utils/                              API error message mapping
```

Dashboard data hooks are colocated in `features/dashboard/hooks`; domain-specific schemas and services stay with their feature. Shared cross-feature contracts, constants, API clients, and error helpers stay under `lib/`.

The root `app/page.tsx` remains starter content. Login, signup, and role dashboards are implemented. The role navigation entries for ticket and user pages are present but disabled until those pages exist. No separate profile page exists.

### Dependencies and configuration

- Next.js 16, React 19, TypeScript 5, Tailwind CSS 4.
- Axios for API transport, Zod for validation, Lucide React for icons.
- React Hook Form and its Zod resolver are installed but the current auth forms use controlled React state and Zod `safeParse` directly; those two packages are currently unnecessary unless later forms adopt React Hook Form.
- `tsconfig.json` enables strict type checking and the `@/*` root alias.
- `next.config.ts` enables cache components and partial prefetching and configures Tailwind Turbopack CSS handling.
- `.env.example` defines the private `BACKEND_API_URL`, used only by Next route handlers to reach the backend (default example: `http://localhost:5000/api`). Browser requests use same-origin proxy routes.
- `app/globals.css` defines canvas, ink, muted, border, brand, brand-dark, brand-soft, surface, font, and page-spacing tokens through Tailwind CSS 4 `@theme inline`.

### Existing reusable UI

- Auth: `AuthLayout`, `AuthFields`, `AuthSubmitButton`, `AuthAlert`, `LoginForm`, `RegistrationForm`, `ProtectedRoute`.
- Layout: `AppLayout`, `Sidebar`, `Topbar`, `ProfileDropdown`, `Footer`.
- Dashboard: shared dashboard frame, metric cards, recent ticket list, loading/error/empty states.
- There is no broad component library or shared table/dialog system yet.

## 3. Backend analysis

### Roles and permissions

Role values are `employee`, `agent`, and `admin`. Authentication requires a bearer access token; middleware verifies the JWT, loads the user from the database, and attaches the current database role to the request. Authorization middleware checks each route’s explicit role allowlist. Frontend guards are navigational only and do not replace backend authorization.

| Capability | Employee | Agent | Admin |
| --- | --- | --- | --- |
| Public signup | Yes; role defaults to Employee | No self-assignment | No self-assignment |
| Login and own profile | Yes | Yes | Yes |
| Create ticket | Yes | No | No |
| List tickets | Own tickets only | All tickets | All tickets |
| Read ticket detail/comments | Own tickets only | Any ticket | Any ticket |
| Delete ticket | Own open ticket only | No | No |
| Assign ticket to self | No | Yes | Yes |
| Update ticket status | No | Yes | Yes |
| List users | No | No | Yes |
| Change user role | No | No | Yes |

Role updates are rechecked by the backend against the actor’s current database role. The backend prevents removing the final Admin.

### API endpoint contract

All routes are mounted under `/api`. Success responses generally use `{ success: true, message, data }`. Errors use `{ success: false, message }`. Paginated list responses place the array in `data` and include `pagination: { page, limit, totalRecords, totalPages, hasNextPage, hasPreviousPage }`.

| Method and endpoint | Permission | Request/query | Response data |
| --- | --- | --- | --- |
| `POST /auth/signup` | Public, rate limited | `{ name, email, password }`; strict body; name 2–100 chars, normalized email, password >=8 chars with lowercase/uppercase/digit and <=72 UTF-8 bytes | `{ user }`, 201; role is assigned Employee by backend |
| `POST /auth/login` | Public, rate limited | `{ email, password }`; strict body | `{ accessToken, user }`, 200 |
| `GET /auth/me` | Authenticated | `Authorization: Bearer <JWT>` | `{ user }` with id/name/email/role/timestamps |
| `POST /tickets` | Employee | `{ title, description, priority? }`; title 3–160, description 1–5000, priority low/medium/high (medium default) | `{ ticket }`, 201 |
| `GET /tickets` | All roles | `page`, `limit` (max 100), `search`, `status`, `priority`, `assignedToMe=true|false`, `sortBy=createdAt|updatedAt`, `sortOrder=asc|desc` | Paginated ticket array; Employee results are requester-scoped; Agent/Admin can list all; `assignedToMe=true` filters to current user as assignee |
| `GET /tickets/:ticketId` | All roles | Mongo ObjectId path; Employee must own ticket | `{ ticket }` |
| `DELETE /tickets/:ticketId` | Employee | Mongo ObjectId path | Success message; deletes only own open ticket and its comments; otherwise 404 |
| `PATCH /tickets/:ticketId/assign` | Agent, Admin | Empty body | `{ ticket }`; assigns to self if unassigned/already assigned to self, otherwise 409 |
| `PATCH /tickets/:ticketId/status` | Agent, Admin | `{ status: open\|in_progress\|resolved }` | `{ ticket }`; allowed transitions below |
| `GET /tickets/:ticketId/comments` | All roles | `page`, `limit` (max 100); Employee must own ticket | Paginated comments, author populated with name/email/role |
| `POST /tickets/:ticketId/comments` | All roles | `{ content }`, trimmed 1–5000 chars; Employee must own ticket | `{ comment }`, author populated |
| `GET /users` | Admin | `page`, `limit` (max 100) | Paginated safe user records |
| `PATCH /users/:userId/role` | Admin | `{ role: employee\|agent\|admin }` | `{ user }`; cannot demote final Admin |
| `GET /health` | Public | None | Health success/message, no `data` field |

Pagination defaults to page 1 / limit 10 and rejects oversized offsets. The backend validates request bodies/queries with strict Zod schemas and responds with the first validation issue as a message.

### Ticket lifecycle rules

- New tickets start `open`; priority defaults to `medium`.
- Employees can create tickets and only see their own tickets/comments.
- Agents/Admins can see all tickets and assign an unassigned ticket to themselves. Another user’s existing assignment causes HTTP 409.
- Status changes are `open → in_progress → resolved`; repeating the current status is accepted idempotently. Other transitions, including moving backward to `open`, return 409.
- Employees may delete only their own open tickets; associated comments are deleted transactionally.
- Comments are allowed to every authenticated role on tickets the caller can access.

## 4. Authentication and frontend session behavior

The backend issues an HS256 JWT containing a user subject and expiry (`JWT_EXPIRES_IN`, default `1h`). It does not issue cookies, refresh tokens, or provide a logout endpoint. The frontend’s Next route handlers exchange login credentials with the API, keep the JWT in an HttpOnly, SameSite=Lax cookie, and add a Bearer header when proxying API calls. `/api/session/me` restores the authoritative profile. A backend 401 clears the cookie; frontend logout clears the cookie locally.

Frontend permissions use the profile role returned by `/auth/me`, never a role supplied by a form or local storage. A 403 causes a profile refresh to account for role changes. Server-side authorization remains the security boundary.

## 5. Current status

| Area | Status | Notes |
| --- | --- | --- |
| Frontend foundation | Complete | Types, API clients, constants, errors, environment example, schemas |
| Login and registration | Complete | Backend validation rules, confirmation password, field/API feedback |
| Auth lifecycle and route guards | Complete | HttpOnly cookie proxy, profile restoration, role redirects, 401/403 handling |
| Shared application shell | Complete | Responsive role sidebar, topbar/profile dropdown, footer |
| Role dashboards | Complete with documented data limits | Employee, Agent, and Admin dashboards use API-backed statistics; exact unassigned and unsupported closed-ticket counts are unavailable |
| Ticket management UI | Complete within backend capabilities | Employee, Agent, and Admin list, assigned-to-me, detail, comment, assignment, status, and supported deletion flows are implemented; unsupported filters and data are documented below |
| User administration UI | Complete with API limits | Admin-only paginated user table and confirmed role updates; backend offers no search, role filter, or sorting |
| Global error handling and fallback UI | Complete | Safe HTTP error mapping, reusable feedback states, route error boundaries, not-found and explicit access-denied UI |
| Responsive and accessibility polish | Complete from static review | Improved shell semantics, keyboard access, dialog focus handling, focus visibility and muted-text contrast; approved visual references are absent |
| Code quality, performance and security review | Complete from static review | Added same-origin mutation checks, abortable dashboard requests, race protection, request ID validation, shared role labels and reduced duplicate search logic |
| Project and API documentation | Complete | README, endpoint-level API integration reference, implementation status, and safe environment example are maintained from the inspected frontend/backend code |
| Landing/home page | Starter placeholder | Root page has not been replaced |
| Approved design comparison | Not possible from repository | No design URL or mockup was found |
| Automated checks | Not run | Per project instruction; schedule once explicitly requested |

## 6. Implementation phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1. Existing codebase analysis and frontend foundation | Inspect both codebases; define API contracts, types, validation, auth service, constants and structure | Complete |
| 2. Frontend architecture and API configuration | Private API URL, typed clients/interceptors, contracts/constants, services, errors, schemas and design tokens | Complete |
| 3. Login and registration UI | Responsive forms, matching validation, API integration, feedback and Employee-only signup | Complete |
| 4. Authentication and role routing | Central auth context, secure session cookie proxy, profile restoration, route guards, redirects, logout | Complete |
| 5. Reusable base layout | One shared responsive shell and centralized role navigation | Complete |
| 6. Role-specific dashboards | Employee, Agent, Admin API-driven dashboard metrics and recent tickets | Complete |
| 7. Employee ticket creation | Create a ticket with backend validation and Employee-only role guard | Complete |
| 8. Employee My Tickets | Employee-scoped search, status/priority filters, sorting, pagination | Complete |
| 9. Employee ticket details and comments | Employee-scoped ticket detail, paginated comments, validated comment creation, loading/error/empty states | Complete |
| 10. Employee ticket deletion | Confirmed deletion of own open tickets from list/details, backend error handling, list and dashboard refresh | Complete |
| 11. Agent dashboard | Application-wide queue totals, Agent assignment totals, recent assigned tickets and navigation actions | Complete; unassigned count awaits API support |
| 12. Agent All Tickets | Agent queue search, status/priority/assignment filters, sorting, pagination, details and comments | Complete |
| 13. Ticket self-assignment and Assigned to Me | Backend-enforced self-assignment, conflict refresh, Agent-assigned listing | Complete |
| 14. Ticket status management | Role-authorized forward transitions, confirmation, conflict refresh and shared status control | Complete |
| 15. Admin dashboard | Full user-role totals, ticket/status totals, recent activity and management navigation | Complete; unassigned/closed ticket metrics await backend support |
| 16. Admin ticket management | Cross-role paginated ticket list, assigned-to-me view, details, comments, self-assignment and status updates | Complete |
| 17. User management and role management | Admin-only paginated user table and confirmed backend role changes | Complete |
| 18. User profile and account experience | Shared profile dropdown, initials fallback, logout and supported account capabilities | Complete; backend provides read-only profiles |
| 19. Global error handling and fallback UI | Safe HTTP status mapping, reusable loading/empty/error states, route error boundaries, not-found and access-denied fallbacks | Complete |
| 20. Responsive UI and accessibility | Static review of responsive layouts, semantics, keyboard access, focus visibility and contrast | Complete; approved designs unavailable for direct comparison |
| 21. Code quality, performance and security | Static frontend review; remove avoidable duplication; harden session, CSRF and request lifecycle behavior | Complete; no test/build/lint/verification commands run |
| 22. Project documentation and API documentation | README, endpoint contracts, phase status, backend dependencies, limitations, and safe environment example | Complete |
| 23. Verification and release readiness | Agreed static checks, tests/build, deployment configuration and handoff | Pending; no verification commands run |

## 7. API dependencies and known limits

### Completed, partial, and pending work

- **Completed:** Phases 1–21, including frontend foundation, authentication, shared layout, role dashboards, Employee ticket flows, Agent ticket flows, Admin ticket and user management, profile dropdown, fallback UI, responsive/accessibility review, and static security/code-quality review.
- **Completed:** Phase 22 documentation. The API reference below and `API_INTEGRATION.md` describe only endpoints and functionality found in the current code.
- **Partially completed:** Dashboard metrics cannot show exact unassigned ticket totals; the backend has no null-assignee query or aggregate endpoint. Approved-design comparison is also incomplete because no design reference is present.
- **Pending:** Phase 23 verification and release readiness. Lint, tests, builds, and browser verification have not been run, as instructed.

Current dashboard cards can use the existing paginated endpoints and their `totalRecords` metadata; no dedicated dashboard-statistics endpoint is required. Dashboard loads make several filtered list requests in parallel, so a dedicated aggregate endpoint could reduce request count later but is not currently required.

The listed ticket and user workflows have backend endpoints. Missing backend dependencies for additional functionality are: an unassigned-ticket filter or aggregate endpoint for exact queue counts; profile, password, and avatar update endpoints; token refresh and logout/revocation endpoints; and any future category, attachment, assignment-to-another-agent, or closed-status support. The backend has no logout/revocation endpoint, no token refresh endpoint, and no profile update endpoint. Consequently logout is client-cookie clearing, expired JWTs require a fresh login, and profile editing is unavailable.

The ticket list and detail endpoints return requester/assignee ObjectIds without populated user profiles, so the UI uses ID fallbacks instead of names. The ticket API supports title text search, status, priority, `createdAt`/`updatedAt` sorting, and page/limit; it does not support categories. Attachments are not present in the backend ticket model or API response.

The Agent dashboard retrieves total accessible tickets, application-wide status counts, and current-Agent assignments from existing pagination metadata and `assignedToMe=true`. The backend has no `assignee is null` filter or aggregate endpoint, so the exact unassigned count is unavailable. The Agent list and details routes are implemented against the existing accessible ticket APIs.

The Agent ticket list and detail endpoints return requester and assignee IDs without populated profiles. The shared table therefore displays ID-based labels until the API includes user names. Assignment filtering supports `assignedToMe=true`; the API cannot filter for tickets assigned to another agent or for unassigned tickets. Category filtering is not supported. Assignment uses the authenticated Agent/Admin identity and the backend's atomic self-assignment endpoint; a 409 causes the frontend to refresh the ticket state. These are unsupported API capabilities, not implemented frontend features.

Admin role totals use the Admin-only user list API and aggregate all paginated records, verifying the unique user count against pagination metadata before displaying role subtotals. The backend does not expose an unassigned-ticket filter or a `closed` status, so those Admin dashboard metrics show unavailable states. Admin ticket list, assigned list, details, comments, self-assignment, status management, user listing and role management use the existing Admin-authorized APIs.

The Admin user page uses the existing paginated list and role-update APIs. The backend does not support user search, role filtering, or sorting, and exposes no user creation, deletion, activation, or deactivation routes. Role changes revalidate the actor's current Admin role and protect the last administrator; self-demotion is allowed when another administrator remains, after which the frontend refreshes the session profile and routes to the user's new dashboard.

The backend profile API is read-only and returns name, email, role and timestamps. There are no profile edit, password change, or avatar upload routes, and the user model has no profile-image field. The shared profile dropdown therefore uses generated initials and supports logout without exposing tokens or passwords; editable account forms are not available without backend API support.

### Phase 2 architecture decisions

- `BACKEND_API_URL` is private to the Next.js server; client requests use same-origin session and backend proxy routes.
- Axios clients use a shared timeout, JSON accept/content headers, same-origin credentials, and centralized authenticated API 401/403 events. Login failures remain form-level errors.
- Reusable ticket and user services define the endpoint boundary for dashboards and future pages instead of putting transport calls in UI components.
- Contracts distinguish auth/profile users (`id`) from lean user-list records (`_id`), matching actual backend serialization. Ticket and comment documents use Mongo `_id`.
- Strict Zod request schemas mirror the backend ticket create/status, comment create, and user-role update validations alongside auth schemas.
- No backend changes or additional dependencies were needed.
