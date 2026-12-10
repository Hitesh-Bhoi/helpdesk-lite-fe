# HelpDesk Lite frontend implementation plan

## Phase 1: Project analysis and frontend foundation

- Inspect the existing frontend structure, installed dependencies, Next.js configuration, and reusable UI code.
- Read the existing backend routes, controllers, validation schemas, authorization middleware, and auth token handling.
- Establish shared API configuration, TypeScript contracts, auth service and schemas, role/route constants, and error utilities.
- No backend behavior or feature screens are changed in this phase.

## Phase 2: Authentication experience — complete

- Add responsive login and registration routes with shared auth layout and form controls.
- Validate fields with the backend-aligned Zod schemas, including password confirmation.
- Integrate the existing auth service, prevent duplicate submissions, and show field/API errors and registration success.
- Store the returned access token through the Phase 1 session helper and route login by the returned role.
- Follow-up: add the role dashboard routes and protected route/session hydration in the app shell phase.

## Phase 3: Authentication, authorization and role-based routing — complete

- Add centralized auth context and `useAuth` state derived from the backend `/auth/me` response.
- Keep the access token in a same-origin HttpOnly cookie and proxy authenticated API requests through Next route handlers.
- Protect role dashboards, gate login/registration for authenticated users, and route after login based on the backend role.
- Handle expired sessions, 401 responses, 403 role denials, and client logout.
- Backend has no logout route; the frontend clears its session cookie locally.

## Phase 4: Shared application shell

- Create full responsive navigation and role-aware layouts for Employee, Agent, and Admin.
- Add shared loading, empty, and error states.

## Phase 4: Reusable base layout — complete

- Add shared responsive sidebar, topbar, profile dropdown, footer, and application layout used by each role dashboard.
- Centralize role navigation for existing Employee, Agent, and Admin ticket and user workflows.
- Keep ticket and user management screen implementation for their dedicated phases.

## Phase 5: Employee ticket workflows

- Implement ticket list, search/filter/pagination, ticket creation, detail, comments, and deletion of eligible open tickets.

## Phase 6: Agent ticket workflows

- Implement ticket queue, assignment to self, status transitions, ticket details, and comments.

## Phase 7: Admin workflows

- Implement cross-role ticket views and user list/role management using the existing admin-only endpoints.

## Phase 8: Responsive and accessibility polish

- Refine mobile and desktop layouts, keyboard behavior, semantic markup, and accessible feedback states.

## Phase 9: Verification and release readiness

- Run the agreed lint, type, test, and build checks; resolve integration issues and document deployment configuration.
