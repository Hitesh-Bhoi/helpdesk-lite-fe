"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { AlertTriangle } from "lucide-react";
import type { Ticket } from "@/lib/types/ticket";
import { TICKET_STATUSES } from "@/lib/constants/tickets";
import { getTicketDeleteErrorMessage } from "@/lib/utils/api-error";

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function DeleteTicketDialog({
  ticket,
  onClose,
  onConfirm,
  onRefresh,
}: {
  ticket: Ticket | null;
  onClose: () => void;
  onConfirm: (ticket: Ticket) => Promise<void>;
  onRefresh?: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const confirming = useRef(false);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;

  useEffect(() => {
    if (!ticket) return;
    setError("");
    setDeleting(false);
    confirming.current = false;
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    cancelButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !confirming.current) closeRef.current();
      if (event.key === "Tab") {
        const focusable = dialog.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled)",
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused.current?.isConnected)
        previouslyFocused.current.focus();
    };
  }, [ticket?._id]);

  if (!ticket) return null;

  const confirm = async () => {
    if (confirming.current || ticket.status !== TICKET_STATUSES.OPEN) return;
    confirming.current = true;
    setDeleting(true);
    setError("");
    try {
      await onConfirm(ticket);
    } catch (reason) {
      setError(getTicketDeleteErrorMessage(reason));
      if (
        axios.isAxiosError(reason) &&
        [404, 409].includes(reason.response?.status ?? 0)
      )
        refreshRef.current?.();
      confirming.current = false;
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#16263b]/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onClose();
      }}
    >
      <section
        ref={dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-ticket-title"
        aria-describedby="delete-ticket-description"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fff0ed] text-[#b93828]">
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <div>
            <h2
              id="delete-ticket-title"
              className="text-lg font-semibold text-[#16263b]"
            >
              Delete this ticket?
            </h2>
            <p
              id="delete-ticket-description"
              className="mt-1 text-sm leading-5 text-[#65758b]"
            >
              This action cannot be undone. The ticket and its conversation will
              be deleted.
            </p>
          </div>
        </div>
        <dl className="mt-5 space-y-3 rounded-xl bg-[#f8fafc] p-4 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
              Ticket
            </dt>
            <dd className="mt-1 font-mono text-xs text-[#52647a]">
              #{ticket._id.slice(-6).toUpperCase()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
              Subject
            </dt>
            <dd className="mt-1 break-words font-medium text-[#26384e]">
              {ticket.title}
            </dd>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
                Priority
              </dt>
              <dd className="mt-1 capitalize text-[#52647a]">
                {ticket.priority}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
                Status
              </dt>
              <dd className="mt-1 capitalize text-[#52647a]">
                {ticket.status.replace(/_/g, " ")}
              </dd>
            </div>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
              Created
            </dt>
            <dd className="mt-1 text-[#52647a]">
              {dateLabel(ticket.createdAt)}
            </dd>
          </div>
        </dl>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-[#f0c7c3] bg-[#fff6f5] p-3 text-sm text-[#9e2f26]"
          >
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButton}
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#52647a] hover:bg-[#f4f7fb] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting || ticket.status !== TICKET_STATUSES.OPEN}
            onClick={() => void confirm()}
            aria-busy={deleting}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#b93828] px-4 text-sm font-semibold text-white hover:bg-[#982e22] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete ticket"}
          </button>
        </div>
      </section>
    </div>
  );
}
