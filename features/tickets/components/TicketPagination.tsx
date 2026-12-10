"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function TicketPagination({
  page,
  totalPages,
  totalRecords,
  limit,
  onPage,
  itemLabel = "tickets",
}: {
  page: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
  onPage: (page: number) => void;
  itemLabel?: string;
}) {
  const start = totalRecords ? (page - 1) * limit + 1 : 0;
  const end = Math.min(page * limit, totalRecords);
  return (
    <footer className="flex flex-col gap-3 border-t border-[#edf1f5] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-xs text-[#65758b]">
        Showing {start}–{end} of {totalRecords} {itemLabel}
      </p>
      <nav
        aria-label={`${itemLabel} pages`}
        className="flex items-center justify-end gap-2"
      >
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#dce4ee] px-3 text-sm font-medium text-[#52647a] disabled:opacity-45"
        >
          <ChevronLeft size={16} />
          Previous
        </button>
        <span aria-current="page" className="px-2 text-sm text-[#52647a]">
          Page {page} of {Math.max(1, totalPages)}
        </span>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#dce4ee] px-3 text-sm font-medium text-[#52647a] disabled:opacity-45"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </nav>
    </footer>
  );
}
