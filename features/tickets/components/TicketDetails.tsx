"use client";

import Link from "next/link";
import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2, UserRoundPlus } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { DeleteTicketDialog } from "@/features/tickets/components/DeleteTicketDialog";
import { CommentForm } from "@/features/tickets/components/CommentForm";
import { CommentList } from "@/features/tickets/components/CommentList";
import { TicketInformation } from "@/features/tickets/components/TicketInformation";
import { TicketStatusControl } from "@/features/tickets/components/TicketStatusControl";
import {
  canAssignTicketToSelf,
  canDeleteTicket,
  canUpdateTicketStatus,
  canViewAllTickets,
} from "@/lib/constants/ticket-permissions";
import { ticketService } from "@/features/tickets/services/ticket.service";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/dashboard/components/DashboardPanels";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { notifyTicketDataChanged } from "@/lib/utils/ticket-events";
import type { PaginationMetadata } from "@/lib/types/api";
import type { Ticket, TicketComment } from "@/lib/types/ticket";
import {
  ApiErrorState,
  ComponentLoading,
} from "@/features/shared/components/Feedback";

const COMMENT_PAGE_SIZE = 50;

function ticketCode(id: string) {
  return `#${id.slice(-6).toUpperCase()}`;
}

export function TicketDetails({
  ticketId,
  backHref = APP_ROUTES.employeeTickets,
  workspaceLabel = "Employee workspace",
}: {
  ticketId: string;
  backHref?: string;
  workspaceLabel?: string;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [pagination, setPagination] = useState<PaginationMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [commentsError, setCommentsError] = useState("");
  const [retry, setRetry] = useState(0);
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null);
  const [assignmentFeedback, setAssignmentFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [assigning, setAssigning] = useState(false);
  const assigningRef = useRef(false);
  const moreRequest = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let detailFailed = false;
    setTicket(null);
    setComments([]);
    setPagination(null);
    setError("");
    setCommentsError("");
    setLoading(true);
    setCommentsLoading(true);
    moreRequest.current += 1;

    void ticketService
      .get(ticketId, controller.signal)
      .then((result) => {
        if (active) setTicket(result);
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return;
        detailFailed = true;
        setTicket(null);
        setComments([]);
        setPagination(null);
        setError(
          getApiErrorMessage(reason, "This ticket could not be loaded."),
        );
      })
      .finally(() => {
        if (active && !controller.signal.aborted) setLoading(false);
      });

    void ticketService
      .listComments(
        ticketId,
        { page: 1, limit: COMMENT_PAGE_SIZE },
        controller.signal,
      )
      .then((result) => {
        if (!active || detailFailed) return;
        setComments(result.data);
        setPagination(result.pagination);
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return;
        setComments([]);
        setPagination(null);
        setCommentsError(
          getApiErrorMessage(reason, "Comments could not be loaded."),
        );
      })
      .finally(() => {
        if (active && !controller.signal.aborted) setCommentsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [ticketId, retry]);

  const retryLoad = useCallback(() => setRetry((value) => value + 1), []);

  const loadMore = async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    const requestId = ++moreRequest.current;
    setLoadingMore(true);
    setCommentsError("");
    try {
      const result = await ticketService.listComments(ticketId, {
        page: pagination.page + 1,
        limit: COMMENT_PAGE_SIZE,
      });
      if (requestId !== moreRequest.current) return;
      setComments((current) => [...current, ...result.data]);
      setPagination(result.pagination);
    } catch (reason) {
      if (requestId === moreRequest.current)
        setCommentsError(
          getApiErrorMessage(reason, "Older comments could not be loaded."),
        );
    } finally {
      if (requestId === moreRequest.current) setLoadingMore(false);
    }
  };

  const onCommentAdded = (comment: TicketComment) => {
    setComments((current) => [...current, comment]);
    setPagination((current) =>
      current
        ? { ...current, totalRecords: current.totalRecords + 1 }
        : current,
    );
    setCommentsError("");
  };

  const confirmDelete = async (target: Ticket) => {
    await ticketService.delete(target._id);
    notifyTicketDataChanged();
    router.replace(`${APP_ROUTES.employeeTickets}?deleted=1`);
  };

  const assignToMe = async () => {
    if (
      !ticket ||
      assigningRef.current ||
      !user ||
      !canAssignTicketToSelf(user.role, ticket)
    )
      return;
    assigningRef.current = true;
    setAssigning(true);
    setAssignmentFeedback(null);
    try {
      const updated = await ticketService.assignToSelf(ticket._id);
      setTicket(updated);
      setAssignmentFeedback({
        type: "success",
        message: "Ticket assigned to you.",
      });
      notifyTicketDataChanged();
    } catch (reason) {
      if (axios.isAxiosError(reason) && reason.response?.status === 409) {
        try {
          const latest = await ticketService.get(ticket._id);
          setTicket(latest);
          const assignedTo =
            latest.assignee === user?.id
              ? "you"
              : latest.assignee
                ? `Agent #${latest.assignee.slice(-6).toUpperCase()}`
                : "another agent";
          setAssignmentFeedback({
            type: "error",
            message: `Another agent claimed this ticket first. It is now assigned to ${assignedTo}.`,
          });
        } catch {
          setAssignmentFeedback({
            type: "error",
            message:
              "Another agent claimed this ticket first. Ticket details could not be refreshed.",
          });
        }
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
      setAssigning(false);
    }
  };

  if (loading)
    return (
      <div className="mx-auto w-full max-w-5xl rounded-2xl border border-[#e2e8f0] bg-white p-8">
        <ComponentLoading label="Loading ticket…" />
      </div>
    );
  if (error || !ticket)
    return (
      <main className="mx-auto w-full max-w-5xl space-y-5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e]"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to tickets
        </Link>
        <ApiErrorState
          title={
            error.includes("found")
              ? "Ticket unavailable"
              : "Ticket details could not be loaded"
          }
          message={error || "Ticket not found."}
          onRetry={retryLoad}
        />
      </main>
    );

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to tickets
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#0f766e]">
            {workspaceLabel} · {ticketCode(ticket._id)}
          </p>
          <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-[#16263b]">
            {ticket.title || "Untitled ticket"}
          </h1>
          <p className="mt-2 inline-flex items-center gap-2">
            <TicketStatusBadge status={ticket.status} />
            <TicketPriorityBadge priority={ticket.priority} />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user && canAssignTicketToSelf(user.role, ticket) && (
            <button
              type="button"
              onClick={() => void assignToMe()}
              disabled={assigning}
              aria-busy={assigning}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] disabled:cursor-wait disabled:opacity-60"
            >
              <UserRoundPlus size={16} aria-hidden="true" />
              {assigning ? "Assigning…" : "Assign to Me"}
            </button>
          )}
          {user &&
            canViewAllTickets(user.role) &&
            ticket.assignee === user.id && (
              <span className="inline-flex min-h-10 items-center rounded-xl bg-[#e9f5f2] px-4 text-sm font-semibold text-[#0b665f]">
                Assigned to you
              </span>
            )}
          {user && canDeleteTicket(user.role, ticket) && (
            <button
              type="button"
              onClick={() => setTicketToDelete(ticket)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#f0c7c3] px-4 text-sm font-semibold text-[#9e2f26] hover:bg-[#fff6f5] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete ticket
            </button>
          )}
          <button
            type="button"
            onClick={retryLoad}
            className="inline-flex min-h-10 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb]"
          >
            Reload ticket
          </button>
        </div>
      </header>
      {assignmentFeedback && (
        <p
          role={assignmentFeedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border p-4 text-sm ${assignmentFeedback.type === "error" ? "border-[#f0c7c3] bg-[#fff6f5] text-[#9e2f26]" : "border-[#b9e4dc] bg-[#f1fbf8] text-[#176a55]"}`}
        >
          {assignmentFeedback.message}
        </p>
      )}
      <TicketInformation ticket={ticket} currentUserId={user?.id} />
      {user && canUpdateTicketStatus(user.role) && (
        <TicketStatusControl
          ticket={ticket}
          onUpdated={setTicket}
          onUnavailable={() => {
            setTicket(null);
            setError("This ticket is no longer available.");
          }}
        />
      )}
      <CommentList
        comments={comments}
        loading={commentsLoading}
        error={commentsError}
        hasMore={Boolean(pagination?.hasNextPage)}
        loadingMore={loadingMore}
        onRetry={retryLoad}
        onLoadMore={() => void loadMore()}
      />
      {!commentsLoading && (
        <CommentForm
          key={ticketId}
          ticketId={ticketId}
          onCommentAdded={onCommentAdded}
        />
      )}
      <DeleteTicketDialog
        ticket={ticketToDelete}
        onClose={() => setTicketToDelete(null)}
        onConfirm={confirmDelete}
        onRefresh={retryLoad}
      />
    </main>
  );
}
