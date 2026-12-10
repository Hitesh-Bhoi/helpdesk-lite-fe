"use client";

import { useCallback, type ReactNode } from "react";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  CircleDot,
  Users,
  Ticket,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { dashboardService } from "@/features/dashboard/services/dashboard.service";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import type { Ticket as TicketModel } from "@/lib/types/ticket";
import { APP_ROUTES } from "@/lib/constants/routes";
import {
  ApiErrorState,
  ComponentLoading,
  SkeletonCards,
} from "@/features/shared/components/Feedback";

 // This component represents a dashboard frame that provides a consistent layout for different user roles (employee, agent, admin) within the application. It accepts props for the user's name, heading, subheading, an optional action element (e.g., buttons or links), and children components to be rendered within the frame. The component displays a greeting to the user, along with the provided heading and subheading, and renders any additional action elements passed as props. The children components are displayed below the header section, allowing for flexible content within the dashboard frame.
export function MetricCard({
  label,
  value,
  icon: Icon,
  tone,
  note,
}: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  tone: string;
  note?: string;
}) {
  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-[#65758b]">{label}</p>
        <span
          className={`flex size-10 items-center justify-center rounded-xl ${tone}`}
        >
          <Icon size={19} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#16263b]">
        {value === null ? "—" : value.toLocaleString()}
      </p>
      {note && <p className="mt-2 text-xs leading-5 text-[#65758b]">{note}</p>}
    </section>
  );
}

function Metrics({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
  );
}

function DashboardState({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  if (loading) return <SkeletonCards />;
  if (!error) return null;
  return (
    <ApiErrorState
      message={error}
      onRetry={onRetry}
      title="Dashboard data is unavailable"
    />
  );
}

export function TicketStatusBadge({
  status,
}: {
  status: TicketModel["status"];
}) {
  const styles = {
    open: "bg-[#fff5e8] text-[#a65f0b]",
    in_progress: "bg-[#eef2ff] text-[#4b5db1]",
    resolved: "bg-[#edf8f1] text-[#287a48]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function TicketPriorityBadge({
  priority,
}: {
  priority: TicketModel["priority"];
}) {
  const styles = {
    low: "bg-[#f1f5f9] text-[#52647a]",
    medium: "bg-[#eef2ff] text-[#4b5db1]",
    high: "bg-[#fff0ed] text-[#b93828]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

function RecentTickets({
  tickets,
  loading,
  label = "Recent tickets",
  failed = false,
}: {
  tickets: TicketModel[] | null;
  loading: boolean;
  label?: string;
  failed?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
      <div className="border-b border-[#edf1f5] px-5 py-4 sm:px-6">
        <h2 className="font-semibold text-[#16263b]">{label}</h2>
        <p className="mt-1 text-xs text-[#65758b]">
          Latest activity from your ticket queue
        </p>
      </div>
      {loading ? (
        <p role="status" className="p-6 text-sm text-[#65758b]">
          Loading recent tickets…
        </p>
      ) : failed ? (
        <p className="p-6 text-sm text-[#65758b]">
          Recent ticket activity is unavailable.
        </p>
      ) : !tickets?.length ? (
        <div className="px-6 py-10 text-center">
          <ClipboardList className="mx-auto text-[#65758b]" size={24} />
          <p className="mt-3 text-sm font-medium text-[#52647a]">
            No tickets to show yet
          </p>
          <p className="mt-1 text-xs text-[#65758b]">
            New activity will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#edf1f5]">
          {tickets.map((ticket) => (
            <li
              key={ticket._id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#26384e]">
                  {ticket.title}
                </p>
                <p className="mt-1 text-xs text-[#65758b]">
                  Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <span className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs font-medium text-[#52647a]">
                {ticket.status.replace("_", " ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function EmployeeDashboard({ name }: { name: string }) {
  const load = useCallback(
    (signal: AbortSignal) => dashboardService.employee(signal),
    [],
  );
  const { data, loading, error, refresh } = useDashboard(load);
  return (
    <DashboardFrame
      name={name}
      heading="Employee dashboard"
      subheading="A quick look at your support requests."
      action={
        <div className="flex gap-2">
          <Link
            href={APP_ROUTES.employeeTickets}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb]"
          >
            View all tickets
          </Link>
          <Link
            href={APP_ROUTES.employeeCreateTicket}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c]"
          >
            <Ticket size={17} />
            Create ticket
          </Link>
        </div>
      }
    >
      <DashboardState loading={loading} error={error} onRetry={refresh} />
      {!error && (
        <Metrics>
          <MetricCard
            label="Total tickets"
            value={data?.total ?? null}
            icon={Ticket}
            tone="bg-[#e9f5f2] text-[#0f766e]"
          />
          <MetricCard
            label="Open"
            value={data?.open ?? null}
            icon={CircleDot}
            tone="bg-[#fff5e8] text-[#b76b12]"
          />
          <MetricCard
            label="In progress"
            value={data?.inProgress ?? null}
            icon={Clock3}
            tone="bg-[#eef2ff] text-[#5367bd]"
          />
          <MetricCard
            label="Resolved"
            value={data?.resolved ?? null}
            icon={CheckCircle2}
            tone="bg-[#edf8f1] text-[#318451]"
          />
        </Metrics>
      )}
      <EmployeeRecentTickets
        tickets={data?.recent ?? null}
        loading={loading}
        failed={Boolean(error)}
      />
    </DashboardFrame>
  );
}

function EmployeeRecentTickets({
  tickets,
  loading,
  failed,
}: {
  tickets: TicketModel[] | null;
  loading: boolean;
  failed: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
      <header className="flex items-center justify-between border-b border-[#edf1f5] px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-semibold text-[#16263b]">Recent tickets</h2>
          <p className="mt-1 text-xs text-[#65758b]">
            Your latest support requests
          </p>
        </div>
        <Link
          href={APP_ROUTES.employeeTickets}
          className="text-sm font-semibold text-[#0f766e] hover:underline"
        >
          View all
        </Link>
      </header>
      {loading ? (
        <p role="status" className="p-6 text-sm text-[#65758b]">
          Loading recent tickets…
        </p>
      ) : failed ? (
        <p className="p-6 text-sm text-[#65758b]">
          Recent ticket data is unavailable.
        </p>
      ) : !tickets?.length ? (
        <div className="px-6 py-10 text-center">
          <ClipboardList className="mx-auto text-[#65758b]" size={24} />
          <p className="mt-3 text-sm font-medium text-[#52647a]">
            No tickets yet
          </p>
          <p className="mt-1 text-xs text-[#65758b]">
            Create a ticket when you need support.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#65758b]">
              <tr>
                <th className="px-5 py-3 sm:px-6">Ticket</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-5 py-3 sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf1f5]">
              {tickets.map((ticket) => (
                <tr key={ticket._id} className="text-sm">
                  <td className="px-5 py-4 font-mono text-xs text-[#65758b] sm:px-6">
                    #{ticket._id.slice(-6).toUpperCase()}
                  </td>
                  <td className="max-w-64 truncate px-4 py-4 font-medium text-[#26384e]">
                    {ticket.title}
                  </td>
                  <td className="px-4 py-4">
                    <TicketPriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-4 py-4">
                    <TicketStatusBadge status={ticket.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#65758b]">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 sm:px-6">
                    <span className="text-xs text-[#65758b]">
                      Details unavailable
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function AgentDashboard({ name }: { name: string }) {
  const load = useCallback(
    (signal: AbortSignal) => dashboardService.agent(signal),
    [],
  );
  const { data, loading, error, refresh } = useDashboard(load);
  return (
    <DashboardFrame
      name={name}
      heading="Agent dashboard"
      subheading="Application queue totals and your assigned workload."
      action={
        <div className="flex flex-wrap gap-2">
          <Link
            href={APP_ROUTES.agentTickets}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
          >
            All Tickets
          </Link>
          <Link
            href={APP_ROUTES.agentAssignments}
            className="inline-flex min-h-11 items-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
          >
            Assigned to Me
          </Link>
        </div>
      }
    >
      <DashboardState loading={loading} error={error} onRetry={refresh} />
      {!error && (
        <>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#65758b]">
              Application queue
            </h2>
            <Metrics>
              <MetricCard
                label="Total accessible tickets"
                value={data?.total ?? null}
                icon={Ticket}
                tone="bg-[#e9f5f2] text-[#0f766e]"
              />
              <MetricCard
                label="Unassigned tickets"
                value={data?.unassigned ?? null}
                icon={Users}
                tone="bg-[#eef2ff] text-[#5367bd]"
                note="Unavailable: the ticket API has no unassigned-ticket filter."
              />
              <MetricCard
                label="All open tickets"
                value={data?.open ?? null}
                icon={CircleDot}
                tone="bg-[#fff5e8] text-[#b76b12]"
              />
              <MetricCard
                label="All in-progress tickets"
                value={data?.inProgress ?? null}
                icon={Clock3}
                tone="bg-[#eef2ff] text-[#5367bd]"
              />
              <MetricCard
                label="All resolved tickets"
                value={data?.resolved ?? null}
                icon={CheckCircle2}
                tone="bg-[#edf8f1] text-[#318451]"
              />
            </Metrics>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#65758b]">
              Your assignments
            </h2>
            <Metrics>
              <MetricCard
                label="Assigned to me"
                value={data?.assigned ?? null}
                icon={Ticket}
                tone="bg-[#e9f5f2] text-[#0f766e]"
              />
            </Metrics>
          </div>
        </>
      )}
      <RecentTickets
        tickets={data?.recent ?? null}
        loading={loading}
        label="Recent assigned tickets"
        failed={Boolean(error)}
      />
    </DashboardFrame>
  );
}

export function AdminDashboard({ name }: { name: string }) {
  const load = useCallback(
    (signal: AbortSignal) => dashboardService.admin(signal),
    [],
  );
  const { data, loading, error, refresh } = useDashboard(load, {
    watchUsers: true,
  });
  const roleTotalsNote =
    "Role totals are unavailable because a consistent complete user listing could not be retrieved.";
  return (
    <DashboardFrame
      name={name}
      heading="Admin dashboard"
      subheading="An overview of users and support activity."
      action={
        <div className="flex flex-wrap gap-2">
          <Link
            href={APP_ROUTES.adminTickets}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
          >
            Manage tickets
          </Link>
          <Link
            href={APP_ROUTES.adminUsers}
            className="inline-flex min-h-11 items-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
          >
            Manage users
          </Link>
        </div>
      }
    >
      <DashboardState loading={loading} error={error} onRetry={refresh} />
      {!error && (
        <>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#65758b]">
              Users
            </h2>
            <Metrics>
              <MetricCard
                label="Total users"
                value={data?.users ?? null}
                icon={Users}
                tone="bg-[#eef2ff] text-[#5367bd]"
              />
              <MetricCard
                label="Employees"
                value={data?.employees ?? null}
                icon={Users}
                tone="bg-[#e9f5f2] text-[#0f766e]"
                note={data?.employees === null ? roleTotalsNote : undefined}
              />
              <MetricCard
                label="Agents"
                value={data?.agents ?? null}
                icon={Users}
                tone="bg-[#fff5e8] text-[#b76b12]"
                note={data?.agents === null ? roleTotalsNote : undefined}
              />
              <MetricCard
                label="Administrators"
                value={data?.administrators ?? null}
                icon={Users}
                tone="bg-[#eef2ff] text-[#5367bd]"
                note={
                  data?.administrators === null ? roleTotalsNote : undefined
                }
              />
            </Metrics>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#65758b]">
              Tickets
            </h2>
            <Metrics>
              <MetricCard
                label="Total tickets"
                value={data?.tickets ?? null}
                icon={Ticket}
                tone="bg-[#e9f5f2] text-[#0f766e]"
              />
              <MetricCard
                label="Unassigned"
                value={data?.unassigned ?? null}
                icon={CircleDot}
                tone="bg-[#fff5e8] text-[#b76b12]"
                note="Unavailable: the backend has no unassigned-ticket filter."
              />
              <MetricCard
                label="Open"
                value={data?.open ?? null}
                icon={CircleDot}
                tone="bg-[#fff5e8] text-[#b76b12]"
              />
              <MetricCard
                label="In progress"
                value={data?.inProgress ?? null}
                icon={Clock3}
                tone="bg-[#eef2ff] text-[#5367bd]"
              />
              <MetricCard
                label="Resolved"
                value={data?.resolved ?? null}
                icon={CheckCircle2}
                tone="bg-[#edf8f1] text-[#318451]"
              />
              <MetricCard
                label="Closed"
                value={data?.closed ?? null}
                icon={CheckCircle2}
                tone="bg-[#f1f5f9] text-[#52647a]"
                note="Unavailable: the backend supports open, in-progress and resolved only."
              />
            </Metrics>
          </div>
        </>
      )}
      <RecentTickets
        tickets={data?.recent ?? null}
        loading={loading}
        label="Recent ticket activity"
        failed={Boolean(error)}
      />
    </DashboardFrame>
  );
}

function DashboardFrame({
  name,
  heading,
  subheading,
  action,
  children,
}: {
  name: string;
  heading: string;
  subheading: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0f766e]">
            Welcome back, {name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">
            {heading}
          </h1>
          <p className="mt-2 text-sm text-[#65758b]">{subheading}</p>
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}
