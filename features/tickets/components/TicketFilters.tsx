"use client";

import { RotateCcw, Search } from "lucide-react";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/constants/tickets";

export function TicketFilters({
  search,
  status,
  priority,
  pageSize,
  onSearch,
  onStatus,
  onPriority,
  onPageSize,
  onClear,
  hasFilters,
  assignment,
  onAssignment,
}: {
  search: string;
  status: string;
  priority: string;
  pageSize: number;
  onSearch: (value: string) => void;
  onStatus: (value: string) => void;
  onPriority: (value: string) => void;
  onPageSize: (value: number) => void;
  onClear: () => void;
  hasFilters: boolean;
  assignment?: string;
  onAssignment?: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center">
      <label className="relative min-w-52 flex-1">
        <span className="sr-only">Search tickets by subject</span>
        <Search
          size={17}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65758b]"
        />
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search by subject"
          className="min-h-10 w-full rounded-xl border border-[#dce4ee] py-2 pl-9 pr-3 text-sm outline-none placeholder:text-[#65758b] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10"
        />
      </label>
      <label className="text-xs font-medium text-[#65758b]">
        Status{" "}
        <select
          value={status}
          onChange={(event) => onStatus(event.target.value)}
          className="ml-2 min-h-10 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e]"
        >
          <option value="">All statuses</option>
          <option value={TICKET_STATUSES.OPEN}>Open</option>
          <option value={TICKET_STATUSES.IN_PROGRESS}>In progress</option>
          <option value={TICKET_STATUSES.RESOLVED}>Resolved</option>
        </select>
      </label>
      <label className="text-xs font-medium text-[#65758b]">
        Priority{" "}
        <select
          value={priority}
          onChange={(event) => onPriority(event.target.value)}
          className="ml-2 min-h-10 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e]"
        >
          <option value="">All priorities</option>
          <option value={TICKET_PRIORITIES.LOW}>Low</option>
          <option value={TICKET_PRIORITIES.MEDIUM}>Medium</option>
          <option value={TICKET_PRIORITIES.HIGH}>High</option>
        </select>
      </label>
      {onAssignment && (
        <label className="text-xs font-medium text-[#65758b]">
          Assignment{" "}
          <select
            value={assignment ?? ""}
            onChange={(event) => onAssignment(event.target.value)}
            className="ml-2 min-h-10 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e]"
          >
            <option value="">All tickets</option>
            <option value="true">Assigned to me</option>
          </select>
        </label>
      )}
      <label className="text-xs font-medium text-[#65758b]">
        Rows{" "}
        <select
          value={pageSize}
          onChange={(event) => onPageSize(Number(event.target.value))}
          className="ml-2 min-h-10 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e]"
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </label>
      <button
        type="button"
        onClick={onClear}
        disabled={!hasFilters}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-[#52647a] hover:bg-[#f4f7fb] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <RotateCcw size={15} />
        Clear filters
      </button>
    </div>
  );
}
