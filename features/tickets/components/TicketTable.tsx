"use client";

import Link from "next/link";
import { ArrowUpDown, Eye, Trash2 } from "lucide-react";
import type { Ticket } from "@/lib/types/ticket";
import { TicketPriorityBadge, TicketStatusBadge } from "@/features/dashboard/components/DashboardPanels";
import { TICKET_STATUSES } from "@/lib/constants/tickets";

export function TicketTable({ tickets, sortBy, sortOrder, onSort, onDelete }: { tickets: Ticket[]; sortBy: "createdAt" | "updatedAt"; sortOrder: "asc" | "desc"; onSort: (field: "createdAt" | "updatedAt") => void; onDelete: (ticket: Ticket) => void }) {
  const sortButton = (label: string, field: "createdAt" | "updatedAt") => <button type="button" onClick={() => onSort(field)} className="inline-flex items-center gap-1.5 hover:text-[#26384e] focus-visible:outline-2 focus-visible:outline-[#0f766e]">{label}<ArrowUpDown size={13} aria-label={sortBy === field ? `Sorted ${sortOrder === "asc" ? "ascending" : "descending"}` : "Sort"} /></button>;
  return <div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left">
    <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#8291a3]"><tr><th className="px-5 py-3">Ticket ID</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Assigned agent</th><th className="px-4 py-3">{sortButton("Created", "createdAt")}</th><th className="px-4 py-3">{sortButton("Updated", "updatedAt")}</th><th className="px-5 py-3">Actions</th></tr></thead>
    <tbody className="divide-y divide-[#edf1f5]">{tickets.map((ticket) => <tr key={ticket._id} className="text-sm hover:bg-[#fbfcfe]"><td className="px-5 py-4 font-mono text-xs text-[#65758b]">#{ticket._id.slice(-6).toUpperCase()}</td><td className="max-w-60 truncate px-4 py-4 font-medium text-[#26384e]" title={ticket.title}>{ticket.title}</td><td className="px-4 py-4"><TicketPriorityBadge priority={ticket.priority} /></td><td className="px-4 py-4"><TicketStatusBadge status={ticket.status} /></td><td className="px-4 py-4 text-[#65758b]">{ticket.assignee ? `Agent #${ticket.assignee.slice(-6).toUpperCase()}` : "Unassigned"}</td><td className="whitespace-nowrap px-4 py-4 text-[#65758b]">{new Date(ticket.createdAt).toLocaleDateString()}</td><td className="whitespace-nowrap px-4 py-4 text-[#65758b]">{new Date(ticket.updatedAt).toLocaleDateString()}</td><td className="px-5 py-4"><div className="flex items-center gap-1"><Link href={`/employee/tickets/${ticket._id}`} aria-label={`View ${ticket.title}`} title="View ticket" className="rounded-lg p-2 text-[#52647a] hover:bg-[#e9f5f2] hover:text-[#0f766e]"><Eye size={16} /></Link>{ticket.status === TICKET_STATUSES.OPEN && <button type="button" onClick={() => onDelete(ticket)} aria-label={`Delete ${ticket.title}`} title="Delete open ticket" className="rounded-lg p-2 text-[#9e2f26] hover:bg-[#fff0ed]"><Trash2 size={16} /></button>}</div></td></tr>)}</tbody>
  </table></div>;
}
