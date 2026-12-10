"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle, Trash2 } from "lucide-react";
import { DeleteTicketDialog } from "@/features/tickets/components/DeleteTicketDialog";
import { CommentForm } from "@/features/tickets/components/CommentForm";
import { CommentList } from "@/features/tickets/components/CommentList";
import { TicketInformation } from "@/features/tickets/components/TicketInformation";
import { ticketService } from "@/features/tickets/services/ticket.service";
import { TicketPriorityBadge, TicketStatusBadge } from "@/features/dashboard/components/DashboardPanels";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { notifyTicketDataChanged } from "@/lib/utils/ticket-events";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import type { PaginationMetadata } from "@/lib/types/api";
import type { Ticket, TicketComment } from "@/lib/types/ticket";

const COMMENT_PAGE_SIZE = 50;

function ticketCode(id: string) {
  return `#${id.slice(-6).toUpperCase()}`;
}

export function TicketDetails({ ticketId, backHref = APP_ROUTES.employeeTickets, workspaceLabel = "Employee workspace", allowDelete = true }: { ticketId: string; backHref?: string; workspaceLabel?: string; allowDelete?: boolean }) {
  const router = useRouter();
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

    void ticketService.get(ticketId, controller.signal)
      .then((result) => { if (active) setTicket(result); })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return;
        detailFailed = true;
        setTicket(null);
        setComments([]);
        setPagination(null);
        setError(getApiErrorMessage(reason, "This ticket could not be loaded."));
      })
      .finally(() => { if (active && !controller.signal.aborted) setLoading(false); });

    void ticketService.listComments(ticketId, { page: 1, limit: COMMENT_PAGE_SIZE }, controller.signal)
      .then((result) => {
        if (!active || detailFailed) return;
        setComments(result.data);
        setPagination(result.pagination);
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return;
        setComments([]);
        setPagination(null);
        setCommentsError(getApiErrorMessage(reason, "Comments could not be loaded."));
      })
      .finally(() => { if (active && !controller.signal.aborted) setCommentsLoading(false); });

    return () => { active = false; controller.abort(); };
  }, [ticketId, retry]);

  const retryLoad = useCallback(() => setRetry((value) => value + 1), []);

  const loadMore = async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    const requestId = ++moreRequest.current;
    setLoadingMore(true);
    setCommentsError("");
    try {
      const result = await ticketService.listComments(ticketId, { page: pagination.page + 1, limit: COMMENT_PAGE_SIZE });
      if (requestId !== moreRequest.current) return;
      setComments((current) => [...current, ...result.data]);
      setPagination(result.pagination);
    } catch (reason) {
      if (requestId === moreRequest.current) setCommentsError(getApiErrorMessage(reason, "Older comments could not be loaded."));
    } finally {
      if (requestId === moreRequest.current) setLoadingMore(false);
    }
  };

  const onCommentAdded = (comment: TicketComment) => {
    setComments((current) => [...current, comment]);
    setPagination((current) => current ? { ...current, totalRecords: current.totalRecords + 1 } : current);
    setCommentsError("");
  };

  const confirmDelete = async (target: Ticket) => {
    await ticketService.delete(target._id);
    notifyTicketDataChanged();
    router.replace(`${APP_ROUTES.employeeTickets}?deleted=1`);
  };

  if (loading) return <div role="status" className="mx-auto w-full max-w-5xl rounded-2xl border border-[#e2e8f0] bg-white p-8 text-sm text-[#65758b]">Loading ticket…</div>;
  if (error || !ticket) return <main className="mx-auto w-full max-w-5xl space-y-5">
    <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e]"><ArrowLeft size={17} aria-hidden="true" />Back to tickets</Link>
    <div role="alert" className="rounded-2xl border border-[#f0c7c3] bg-[#fff6f5] p-6"><p className="flex items-center gap-2 text-sm font-medium text-[#9e2f26]"><AlertCircle size={18} aria-hidden="true" />{error || "Ticket not found."}</p><p className="mt-2 text-sm text-[#65758b]">The ticket may not exist or may not be available to your account.</p><button type="button" onClick={retryLoad} className="mt-4 rounded-lg border border-[#e7b6b1] px-3 py-2 text-sm font-semibold text-[#9e2f26] hover:bg-white">Try again</button></div>
  </main>;

  return <main className="mx-auto w-full max-w-5xl space-y-6">
    <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e] focus-visible:outline-2 focus-visible:outline-[#0f766e]"><ArrowLeft size={17} aria-hidden="true" />Back to tickets</Link>
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><p className="text-sm font-medium text-[#0f766e]">{workspaceLabel} · {ticketCode(ticket._id)}</p><h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-[#16263b]">{ticket.title || "Untitled ticket"}</h1><p className="mt-2 inline-flex items-center gap-2"><TicketStatusBadge status={ticket.status} /><TicketPriorityBadge priority={ticket.priority} /></p></div>
      <div className="flex flex-wrap gap-2">{allowDelete && ticket.status === TICKET_STATUSES.OPEN && <button type="button" onClick={() => setTicketToDelete(ticket)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#f0c7c3] px-4 text-sm font-semibold text-[#9e2f26] hover:bg-[#fff6f5] focus-visible:outline-2 focus-visible:outline-[#0f766e]"><Trash2 size={16} aria-hidden="true" />Delete ticket</button>}<button type="button" onClick={retryLoad} className="inline-flex min-h-10 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb]">Reload ticket</button></div>
    </header>
    <TicketInformation ticket={ticket} />
    <CommentList comments={comments} loading={commentsLoading} error={commentsError} hasMore={Boolean(pagination?.hasNextPage)} loadingMore={loadingMore} onRetry={retryLoad} onLoadMore={() => void loadMore()} />
    {!commentsLoading && <CommentForm key={ticketId} ticketId={ticketId} onCommentAdded={onCommentAdded} />}
    <DeleteTicketDialog ticket={ticketToDelete} onClose={() => setTicketToDelete(null)} onConfirm={confirmDelete} onRefresh={retryLoad} />
  </main>;
}
