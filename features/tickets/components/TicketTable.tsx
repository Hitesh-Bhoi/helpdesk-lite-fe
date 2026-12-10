"use client";

import Link from "next/link";
import { ArrowUpDown, Eye, Trash2 } from "lucide-react";
import type { Ticket } from "@/lib/types/ticket";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/dashboard/components/DashboardPanels";
import type { UserRole } from "@/lib/constants/roles";
import {
  canAssignTicketToSelf,
  canDeleteTicket,
} from "@/lib/constants/ticket-permissions";

export function TicketTable({
  tickets,
  sortBy,
  sortOrder,
  onSort,
  onDelete,
  deletingId,
  audience = "employee",
  detailHref,
  currentUserId,
  onAssign,
  assigningId,
}: {
  tickets: Ticket[];
  sortBy: "createdAt" | "updatedAt";
  sortOrder: "asc" | "desc";
  onSort: (field: "createdAt" | "updatedAt") => void;
  onDelete?: (ticket: Ticket) => void;
  deletingId?: string;
  audience?: UserRole;
  detailHref?: (ticket: Ticket) => string;
  currentUserId?: string;
  onAssign?: (ticket: Ticket) => void;
  assigningId?: string;
}) {
  const sortButton = (label: string, field: "createdAt" | "updatedAt") => (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1.5 hover:text-[#26384e] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
    >
      {label}
      <ArrowUpDown
        size={13}
        aria-label={
          sortBy === field
            ? `Sorted ${sortOrder === "asc" ? "ascending" : "descending"}`
            : "Sort"
        }
      />
    </button>
  );
  return (
    <div className="overflow-x-auto">
      <table
        aria-label="Support tickets"
        className={`w-full ${audience === "agent" ? "min-w-[1080px]" : "min-w-[920px]"} text-left`}
      >
        <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#65758b]">
          <tr>
            <th scope="col" className="px-5 py-3">
              Ticket ID
            </th>
            <th scope="col" className="px-4 py-3">
              Subject
            </th>
            {audience !== "employee" && (
              <th scope="col" className="px-4 py-3">
                Requester
              </th>
            )}
            <th scope="col" className="px-4 py-3">
              Priority
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              Assigned agent
            </th>
            <th scope="col" className="px-4 py-3">
              {sortButton("Created", "createdAt")}
            </th>
            <th scope="col" className="px-4 py-3">
              {sortButton("Updated", "updatedAt")}
            </th>
            <th scope="col" className="px-5 py-3">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf1f5]">
          {tickets.map((ticket) => (
            <tr key={ticket._id} className="text-sm hover:bg-[#fbfcfe]">
              <td className="px-5 py-4 font-mono text-xs text-[#65758b]">
                #{ticket._id.slice(-6).toUpperCase()}
              </td>
              <td
                className="max-w-60 truncate px-4 py-4 font-medium text-[#26384e]"
                title={ticket.title}
              >
                {ticket.title}
              </td>
              {audience !== "employee" && (
                <td
                  className="px-4 py-4 text-[#65758b]"
                  title="Requester profile is not included in this API response"
                >
                  Requester #{ticket.requester.slice(-6).toUpperCase()}
                </td>
              )}
              <td className="px-4 py-4">
                <TicketPriorityBadge priority={ticket.priority} />
              </td>
              <td className="px-4 py-4">
                <TicketStatusBadge status={ticket.status} />
              </td>
              <td className="px-4 py-4 text-[#65758b]">
                {ticket.assignee
                  ? ticket.assignee === currentUserId
                    ? "You"
                    : `Agent #${ticket.assignee.slice(-6).toUpperCase()}`
                  : "Unassigned"}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-[#65758b]">
                {new Date(ticket.createdAt).toLocaleDateString()}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-[#65758b]">
                {new Date(ticket.updatedAt).toLocaleDateString()}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <Link
                    href={
                      detailHref
                        ? detailHref(ticket)
                        : `/employee/tickets/${ticket._id}`
                    }
                    aria-label={`View ${ticket.title}`}
                    title="View ticket"
                    className="rounded-lg p-2 text-[#52647a] hover:bg-[#e9f5f2] hover:text-[#0f766e]"
                  >
                    <Eye size={16} aria-hidden="true" />
                  </Link>
                  {canAssignTicketToSelf(audience, ticket) && onAssign && (
                    <button
                      type="button"
                      onClick={() => onAssign(ticket)}
                      disabled={Boolean(assigningId)}
                      className="rounded-lg px-2.5 py-2 text-xs font-semibold text-[#0f766e] hover:bg-[#e9f5f2] focus-visible:outline-2 focus-visible:outline-[#0f766e] disabled:cursor-wait disabled:opacity-50"
                    >
                      {assigningId === ticket._id
                        ? "Assigning…"
                        : "Assign to Me"}
                    </button>
                  )}
                  {canDeleteTicket(audience, ticket) && onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(ticket)}
                      disabled={Boolean(deletingId)}
                      aria-label={`Delete ${ticket.title}`}
                      title="Delete open ticket"
                      className="rounded-lg p-2 text-[#9e2f26] hover:bg-[#fff0ed] focus-visible:outline-2 focus-visible:outline-[#0f766e] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      {deletingId === ticket._id && (
                        <span className="sr-only">Deleting…</span>
                      )}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
