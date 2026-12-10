"use client";

import axios from "axios";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Ticket as TicketIcon } from "lucide-react";
import { USER_ROLES } from "@/lib/constants/roles";
import { TicketFilters } from "@/features/tickets/components/TicketFilters";
import { TicketPagination } from "@/features/tickets/components/TicketPagination";
import { TicketTable } from "@/features/tickets/components/TicketTable";
import { ticketService } from "@/features/tickets/services/ticket.service";
import { useAuth } from "@/features/auth/AuthProvider";
import { APP_ROUTES } from "@/lib/constants/routes";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/constants/tickets";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import type { Ticket } from "@/lib/types/ticket";
import {
  notifyTicketDataChanged,
  onTicketDataChanged,
} from "@/lib/utils/ticket-events";
import {
  ApiErrorState,
  ComponentLoading,
  NoResults,
} from "@/features/shared/components/Feedback";
import { useDebouncedValue } from "@/features/shared/hooks/useDebouncedValue";

const DEFAULT_LIMIT = 10;
const PAGE_LIMITS = [10, 25, 50, 100];

export function TicketQueue({
  role = USER_ROLES.AGENT,
  assignedOnly = false,
}: {
  role?: typeof USER_ROLES.AGENT | typeof USER_ROLES.ADMIN;
  assignedOnly?: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const query = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const page = Math.max(1, Number(query.get("page")) || 1);
  const limit = PAGE_LIMITS.includes(Number(query.get("limit")))
    ? Number(query.get("limit"))
    : DEFAULT_LIMIT;
  const status = query.get("status") ?? "";
  const priority = query.get("priority") ?? "";
  const assignment =
    assignedOnly || query.get("assignedToMe") === "true" ? "true" : "";
  const sortBy =
    query.get("sortBy") === "updatedAt" ? "updatedAt" : "createdAt";
  const sortOrder = query.get("sortOrder") === "asc" ? "asc" : "desc";
  const queueRoute =
    role === USER_ROLES.ADMIN
      ? APP_ROUTES.adminTickets
      : APP_ROUTES.agentTickets;
  const assignedRoute =
    role === USER_ROLES.ADMIN
      ? APP_ROUTES.adminAssignedTickets
      : APP_ROUTES.agentAssignments;
  const roleName = role === USER_ROLES.ADMIN ? "Administrator" : "Agent";
  const [searchText, setSearchText] = useState(query.get("search") ?? "");
  const debouncedSearch = useDebouncedValue(searchText.trim(), 350);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [assigningId, setAssigningId] = useState("");
  const [assignmentFeedback, setAssignmentFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const assigningRef = useRef(false);
  const sequence = useRef(0);

  const updateQuery = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(queryString);
      Object.entries(updates).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      );
      if (resetPage) next.delete("page");
      const serialized = next.toString();
      router.replace(serialized ? `${pathname}?${serialized}` : pathname, {
        scroll: false,
      });
    },
    [pathname, queryString, router],
  );

  useEffect(() => {
    if (debouncedSearch !== (query.get("search") ?? ""))
      updateQuery({ search: debouncedSearch || null });
  }, [debouncedSearch, query, updateQuery]);

  useEffect(() => {
    setSearchText(query.get("search") ?? "");
  }, [queryString]);
  useEffect(
    () => onTicketDataChanged(() => setRetry((value) => value + 1)),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++sequence.current;
    setLoading(true);
    setError("");
    setTickets([]);
    setTotal(0);
    setTotalPages(0);
    const validStatus = Object.values(TICKET_STATUSES).includes(
      status as Ticket["status"],
    );
    const validPriority = Object.values(TICKET_PRIORITIES).includes(
      priority as Ticket["priority"],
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
          assignedToMe: assignment === "true" ? true : undefined,
          sortBy,
          sortOrder,
        },
        controller.signal,
      )
      .then((result) => {
        if (requestId !== sequence.current) return;
        setTickets(result.data);
        setTotal(result.pagination.totalRecords);
        setTotalPages(result.pagination.totalPages);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted || requestId !== sequence.current) return;
        const message =
          axios.isAxiosError(reason) && reason.response?.status === 403
            ? `Your account is not allowed to view the ${roleName} ticket queue.`
            : getApiErrorMessage(reason, "Tickets could not be loaded.");
        setError(message);
        setTickets([]);
        setTotal(0);
        setTotalPages(0);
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
    assignment,
    sortBy,
    sortOrder,
    retry,
  ]);

  const onSort = (field: "createdAt" | "updatedAt") =>
    updateQuery({
      sortBy: field,
      sortOrder: sortBy === field && sortOrder === "desc" ? "asc" : "desc",
    });
  const clearFilters = () => {
    setSearchText("");
    updateQuery({
      search: null,
      status: null,
      priority: null,
      assignedToMe: null,
      page: null,
      sortBy: null,
      sortOrder: null,
    });
  };
  const hasFilters = Boolean(
    searchText || status || priority || (!assignedOnly && assignment),
  );

  const assignToMe = async (ticket: Ticket) => {
    if (assigningRef.current) return;
    assigningRef.current = true;
    setAssigningId(ticket._id);
    setAssignmentFeedback(null);
    try {
      await ticketService.assignToSelf(ticket._id);
      notifyTicketDataChanged();
      setAssignmentFeedback({
        type: "success",
        message: `“${ticket.title}” is now assigned to you.`,
      });
    } catch (reason) {
      const conflict =
        axios.isAxiosError(reason) && reason.response?.status === 409;
      if (conflict) {
        setAssignmentFeedback({
          type: "error",
          message:
            "Another agent claimed this ticket first. The queue is refreshing with its latest assignment.",
        });
        notifyTicketDataChanged();
      } else {
        setAssignmentFeedback({
          type: "error",
          message: getApiErrorMessage(
            reason,
            "This ticket could not be assigned to you.",
          ),
        });
      }
    } finally {
      assigningRef.current = false;
      setAssigningId("");
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0f766e]">
            {user?.name
              ? `Welcome back, ${user.name}`
              : `${roleName} workspace`}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">
            {assignedOnly ? "Assigned to Me" : "All Tickets"}
          </h1>
          <p className="mt-2 text-sm text-[#65758b]">
            {assignedOnly
              ? `Tickets currently assigned to your ${roleName.toLowerCase()} account.`
              : "Browse the support queue and open a ticket to review its conversation."}
          </p>
        </div>
        <Link
          href={assignedOnly ? queueRoute : assignedRoute}
          className="inline-flex min-h-11 items-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c]"
        >
          {assignedOnly ? "All Tickets" : "Assigned to Me"}
        </Link>
      </header>
      {assignmentFeedback && (
        <div
          role={assignmentFeedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border p-4 text-sm ${assignmentFeedback.type === "error" ? "border-[#f0c7c3] bg-[#fff6f5] text-[#9e2f26]" : "border-[#b9e4dc] bg-[#f1fbf8] text-[#176a55]"}`}
        >
          {assignmentFeedback.message}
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
        onClear={clearFilters}
        hasFilters={hasFilters}
        assignment={assignment}
        onAssignment={
          assignedOnly
            ? undefined
            : (value) => updateQuery({ assignedToMe: value || null })
        }
      />
      {error && (
        <ApiErrorState
          message={error}
          onRetry={() => setRetry((value) => value + 1)}
          title="Ticket queue is unavailable"
        />
      )}
      <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm">
        <header className="border-b border-[#edf1f5] px-5 py-4">
          <h2 className="font-semibold text-[#16263b]">
            {assignment ? "Tickets assigned to me" : "Ticket queue"}
          </h2>
          <p className="mt-1 text-xs text-[#65758b]">
            {loading
              ? "Loading matching tickets…"
              : `${total.toLocaleString()} matching ${total === 1 ? "ticket" : "tickets"}`}
          </p>
        </header>
        {loading ? (
          <div className="p-10 text-center">
            <ComponentLoading
              label="Loading tickets…"
              className="justify-center"
            />
          </div>
        ) : error ? (
          <p className="p-10 text-center text-sm text-[#65758b]">
            Ticket data is unavailable until the request succeeds.
          </p>
        ) : tickets.length ? (
          <TicketTable
            tickets={tickets}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={onSort}
            audience={role}
            currentUserId={user?.id}
            assigningId={assigningId}
            onAssign={assignToMe}
            detailHref={(ticket) => `${queueRoute}/${ticket._id}`}
          />
        ) : hasFilters ? (
          <NoResults
            title="No tickets match these filters"
            onClear={clearFilters}
          />
        ) : (
          <div className="p-10 text-center">
            <TicketIcon className="mx-auto text-[#65758b]" size={28} />
            <p className="mt-3 font-semibold text-[#52647a]">
              No tickets are available
            </p>
            <p className="mt-1 text-sm text-[#65758b]">
              Tickets will appear here when they are created.
            </p>
          </div>
        )}
        {!loading && !error && total > 0 && (
          <TicketPagination
            page={page}
            totalPages={totalPages}
            totalRecords={total}
            limit={limit}
            onPage={(nextPage) =>
              updateQuery({ page: String(nextPage) }, false)
            }
          />
        )}
      </section>
    </main>
  );
}
