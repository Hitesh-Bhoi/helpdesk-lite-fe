"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Ticket as TicketIcon } from "lucide-react";
import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketFilters } from "@/features/tickets/components/TicketFilters";
import { TicketPagination } from "@/features/tickets/components/TicketPagination";
import { TicketTable } from "@/features/tickets/components/TicketTable";
import { DeleteTicketDialog } from "@/features/tickets/components/DeleteTicketDialog";
import { ticketService } from "@/features/tickets/services/ticket.service";
import { useAuth } from "@/features/auth/AuthProvider";
import { USER_ROLES } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/constants/tickets";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import type { Ticket } from "@/lib/types/ticket";
import { notifyTicketDataChanged } from "@/lib/utils/ticket-events";
import {
  ApiErrorState,
  ComponentLoading,
  NoResults,
} from "@/features/shared/components/Feedback";
import { useDebouncedValue } from "@/features/shared/hooks/useDebouncedValue";

const PAGE_SIZE_DEFAULT = 10;

// This page is for the employee to view their tickets. It includes a search and filter functionality, allowing the user to filter tickets by status, priority, and search text. The tickets are displayed in a table format with pagination. The page also provides the ability to delete tickets, with a confirmation dialog. The page is wrapped in a ProtectedRoute component to ensure that only users with the EMPLOYEE role can access it.
export default function MyTicketsPage() {
  return (
    <ProtectedRoute roles={[USER_ROLES.EMPLOYEE]}>
      <AppLayout>
        <MyTicketsContent />
      </AppLayout>
    </ProtectedRoute>
  );
}

// This component handles the main content of the My Tickets page for employees. It manages the state for tickets, filters, pagination, and API interactions. It fetches the tickets based on the current filters and displays them in a table format. It also provides functionality to delete tickets and handle errors during API requests.
function MyTicketsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const query = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const page = Math.max(1, Number(query.get("page")) || 1);
  const limit = [10, 25, 50, 100].includes(Number(query.get("limit")))
    ? Number(query.get("limit"))
    : PAGE_SIZE_DEFAULT;
  const status = query.get("status") ?? "";
  const priority = query.get("priority") ?? "";
  const sortBy =
    query.get("sortBy") === "updatedAt" ? "updatedAt" : "createdAt";
  const sortOrder = query.get("sortOrder") === "asc" ? "asc" : "desc";
  const [searchText, setSearchText] = useState(query.get("search") ?? "");
  const debouncedSearch = useDebouncedValue(searchText.trim(), 350);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [deletingId, setDeletingId] = useState("");
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null);
  const [notice, setNotice] = useState("");
  const sequence = useRef(0);

  // This effect checks if a ticket was deleted based on the query parameter and sets a notice message accordingly. It runs whenever the query parameters change, specifically looking for the "deleted" parameter to indicate that a ticket deletion has occurred.
  useEffect(() => {
    if (query.get("deleted") === "1") setNotice("Ticket deleted successfully.");
  }, [query]);

  const updateQuery = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(queryString);
      for (const [key, value] of Object.entries(updates))
        value ? next.set(key, value) : next.delete(key);
      if (resetPage) next.delete("page");
      const serialized = next.toString();
      router.replace(serialized ? `${pathname}?${serialized}` : pathname, {
        scroll: false,
      });
    },
    [pathname, queryString, router],
  );

   // This effect updates the query parameters in the URL whenever the debounced search text changes. It ensures that the search parameter in the URL reflects the current search input, allowing for consistent state management and navigation.
  useEffect(() => {
    if (debouncedSearch !== (query.get("search") ?? ""))
      updateQuery({ search: debouncedSearch || null });
  }, [debouncedSearch, query, updateQuery]);

  useEffect(() => {
    setSearchText(query.get("search") ?? "");
  }, [queryString]);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++sequence.current;
    setLoading(true);
    setError("");
    setTickets([]);
    setTotalRecords(0);
    setTotalPages(0);
    const validStatus = Object.values(TICKET_STATUSES).includes(
      status as (typeof TICKET_STATUSES)[keyof typeof TICKET_STATUSES],
    );
    const validPriority = Object.values(TICKET_PRIORITIES).includes(
      priority as (typeof TICKET_PRIORITIES)[keyof typeof TICKET_PRIORITIES],
    );
    void ticketService
      .list(
        {
          page,
          limit,
          search: query.get("search") || undefined,
          status: validStatus ? (status as Ticket["status"]) : undefined,
          priority: validPriority
            ? (priority as Ticket["priority"])
            : undefined,
          sortBy,
          sortOrder,
        },
        controller.signal,
      )
      .then((result) => {
        if (requestId !== sequence.current) return;
        setTickets(result.data);
        setTotalRecords(result.pagination.totalRecords);
        setTotalPages(result.pagination.totalPages);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted || requestId !== sequence.current) return;
        setTickets([]);
        setTotalRecords(0);
        setTotalPages(0);
        setError(
          getApiErrorMessage(reason, "Your tickets could not be loaded."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted && requestId === sequence.current)
          setLoading(false);
      });
    return () => controller.abort();
  }, [
    queryString,
    query,
    page,
    limit,
    status,
    priority,
    sortBy,
    sortOrder,
    retry,
  ]);

  const deleteTicket = (ticket: Ticket) => setTicketToDelete(ticket);

  const confirmDeleteTicket = async (ticket: Ticket) => {
    setDeletingId(ticket._id);
    try {
      await ticketService.delete(ticket._id);
      notifyTicketDataChanged();
      setNotice("Ticket deleted successfully.");
      setTicketToDelete(null);
      if (tickets.length === 1 && page > 1)
        updateQuery({ page: String(page - 1) }, false);
      else setRetry((value) => value + 1);
    } finally {
      setDeletingId("");
    }
  };

  const onSort = (field: "createdAt" | "updatedAt") =>
    updateQuery({
      sortBy: field,
      sortOrder: sortBy === field && sortOrder === "desc" ? "asc" : "desc",
    });
  const hasFilters = Boolean(
    searchText || status || priority || query.get("search"),
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0f766e]">
            {user?.name ? `Welcome back, ${user.name}` : "Employee workspace"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">
            My Tickets
          </h1>
          <p className="mt-2 text-sm text-[#65758b]">
            Search and manage your support requests.
          </p>
        </div>
        <Link
          href={APP_ROUTES.employeeCreateTicket}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c]"
        >
          <Plus size={17} />
          Create ticket
        </Link>
      </header>
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#b9e4dc] bg-[#f1fbf8] p-4 text-sm text-[#176a55]"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded px-2 py-1 font-semibold hover:bg-white"
          >
            Dismiss
          </button>
        </div>
      )}
      <TicketFilters
        search={searchText}
        status={status}
        priority={priority}
        pageSize={limit}
        onSearch={setSearchText}
        onStatus={(value) => updateQuery({ status: value || null })}
        onPriority={(value) => updateQuery({ priority: value || null })}
        onPageSize={(value) => updateQuery({ limit: String(value) })}
        onClear={() => {
          setSearchText("");
          updateQuery({
            search: null,
            status: null,
            priority: null,
            page: null,
            sortBy: null,
            sortOrder: null,
          });
        }}
        hasFilters={hasFilters}
      />
      {error && (
        <ApiErrorState
          message={error}
          onRetry={() => setRetry((value) => value + 1)}
          title="Your tickets are unavailable"
        />
      )}
      <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#edf1f5] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#16263b]">Ticket list</h2>
            <p className="mt-1 text-xs text-[#65758b]">
              {loading
                ? "Loading matching tickets…"
                : `${totalRecords.toLocaleString()} matching ${totalRecords === 1 ? "ticket" : "tickets"}`}
            </p>
          </div>
        </div>
        {loading ? (
          <div className="p-10 text-center">
            <ComponentLoading
              label="Loading your tickets…"
              className="justify-center"
            />
          </div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-[#65758b]">
            Ticket list is unavailable until the request succeeds.
          </div>
        ) : tickets.length ? (
          <TicketTable
            tickets={tickets}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={onSort}
            onDelete={deleteTicket}
            deletingId={deletingId}
          />
        ) : hasFilters ? (
          <NoResults
            title="No tickets match these filters"
            onClear={() => {
              setSearchText("");
              updateQuery({
                search: null,
                status: null,
                priority: null,
                page: null,
                sortBy: null,
                sortOrder: null,
              });
            }}
          />
        ) : (
          <div className="p-10 text-center">
            <TicketIcon className="mx-auto text-[#65758b]" size={28} />
            <p className="mt-3 font-semibold text-[#52647a]">
              You haven’t created any tickets yet
            </p>
            <p className="mt-1 text-sm text-[#65758b]">
              Create a ticket to get help from your support team.
            </p>
            <Link
              href={APP_ROUTES.employeeCreateTicket}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0f766e] px-4 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Create ticket
            </Link>
          </div>
        )}
        {!loading && !error && totalRecords > 0 && (
          <TicketPagination
            page={page}
            totalPages={totalPages}
            totalRecords={totalRecords}
            limit={limit}
            onPage={(nextPage) =>
              updateQuery({ page: String(nextPage) }, false)
            }
          />
        )}
      </section>
      {deletingId && (
        <p role="status" className="sr-only">
          Deleting ticket…
        </p>
      )}
      <DeleteTicketDialog
        ticket={ticketToDelete}
        onClose={() => setTicketToDelete(null)}
        onConfirm={confirmDeleteTicket}
        onRefresh={() => setRetry((value) => value + 1)}
      />
    </main>
  );
}
