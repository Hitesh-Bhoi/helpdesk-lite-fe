"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { CommentForm } from "@/features/tickets/components/CommentForm";
import { CommentList } from "@/features/tickets/components/CommentList";
import { TicketInformation } from "@/features/tickets/components/TicketInformation";
import { ticketService } from "@/features/tickets/services/ticket.service";
import { TicketPriorityBadge, TicketStatusBadge } from "@/features/dashboard/components/DashboardPanels";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import type { PaginationMetadata } from "@/lib/types/api";
import type { Ticket, TicketComment } from "@/lib/types/ticket";

const COMMENT_PAGE_SIZE = 50;

function ticketCode(id: string) {
  return `#${id.slice(-6).toUpperCase()}`;
}

export function TicketDetails({ ticketId }: { ticketId: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [pagination, setPagination] = useState<PaginationMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [commentsError, setCommentsError] = useState("");
  const [retry, setRetry] = useState(0);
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

  if (loading) return <div role="status" className="mx-auto w-full max-w-5xl rounded-2xl border border-[#e2e8f0] bg-white p-8 text-sm text-[#65758b]">Loading ticket…</div>;
  if (error || !ticket) return <main className="mx-auto w-full max-w-5xl space-y-5">
    <Link href={APP_ROUTES.employeeTickets} className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e]"><ArrowLeft size={17} aria-hidden="true" />Back to My Tickets</Link>
    <div role="alert" className="rounded-2xl border border-[#f0c7c3] bg-[#fff6f5] p-6"><p className="flex items-center gap-2 text-sm font-medium text-[#9e2f26]"><AlertCircle size={18} aria-hidden="true" />{error || "Ticket not found."}</p><p className="mt-2 text-sm text-[#65758b]">The ticket may not exist or may not be available to your account.</p><button type="button" onClick={retryLoad} className="mt-4 rounded-lg border border-[#e7b6b1] px-3 py-2 text-sm font-semibold text-[#9e2f26] hover:bg-white">Try again</button></div>
  </main>;

  return <main className="mx-auto w-full max-w-5xl space-y-6">
    <Link href={APP_ROUTES.employeeTickets} className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e] focus-visible:outline-2 focus-visible:outline-[#0f766e]"><ArrowLeft size={17} aria-hidden="true" />Back to My Tickets</Link>
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><p className="text-sm font-medium text-[#0f766e]">Employee workspace · {ticketCode(ticket._id)}</p><h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-[#16263b]">{ticket.title || "Untitled ticket"}</h1><p className="mt-2 inline-flex items-center gap-2"><TicketStatusBadge status={ticket.status} /><TicketPriorityBadge priority={ticket.priority} /></p></div>
      <button type="button" onClick={retryLoad} className="inline-flex min-h-10 items-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb]">Reload ticket</button>
    </header>
    <TicketInformation ticket={ticket} />
    <CommentList comments={comments} loading={commentsLoading} error={commentsError} hasMore={Boolean(pagination?.hasNextPage)} loadingMore={loadingMore} onRetry={retryLoad} onLoadMore={() => void loadMore()} />
    {!commentsLoading && <CommentForm key={ticketId} ticketId={ticketId} onCommentAdded={onCommentAdded} />}
  </main>;
}
