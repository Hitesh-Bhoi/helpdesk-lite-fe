"use client";

import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/dashboard/components/DashboardPanels";
import type { Ticket } from "@/lib/types/ticket";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function userLabel(value: string | null, kind: "Requester" | "Agent") {
  if (!value) return kind === "Agent" ? "Unassigned" : "Unavailable";
  return `${kind} #${value.slice(-6).toUpperCase()}`;
}

export function TicketInformation({
  ticket,
  currentUserId,
}: {
  ticket: Ticket;
  currentUserId?: string;
}) {
  return (
    <section
      aria-labelledby="ticket-information-heading"
      className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm"
    >
      <div className="border-b border-[#edf1f5] px-5 py-4 sm:px-6">
        <h2
          id="ticket-information-heading"
          className="font-semibold text-[#16263b]"
        >
          Ticket information
        </h2>
      </div>
      <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Description
          </dt>
          <dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#52647a]">
            {ticket.description || "No description provided."}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Priority
          </dt>
          <dd className="mt-2">
            <TicketPriorityBadge priority={ticket.priority} />
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Status
          </dt>
          <dd className="mt-2">
            <TicketStatusBadge status={ticket.status} />
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Requester
          </dt>
          <dd className="mt-2 text-sm text-[#26384e]">
            {userLabel(ticket.requester, "Requester")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Assigned agent
          </dt>
          <dd className="mt-2 text-sm text-[#26384e]">
            {ticket.assignee && ticket.assignee === currentUserId
              ? "You"
              : userLabel(ticket.assignee, "Agent")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Created
          </dt>
          <dd className="mt-2 text-sm text-[#52647a]">
            {formatDate(ticket.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
            Last updated
          </dt>
          <dd className="mt-2 text-sm text-[#52647a]">
            {formatDate(ticket.updatedAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
