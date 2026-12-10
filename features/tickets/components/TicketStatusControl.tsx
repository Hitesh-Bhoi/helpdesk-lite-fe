"use client";

import { useRef, useState } from "react";
import axios from "axios";
import {
  TICKET_STATUSES,
  TICKET_STATUS_TRANSITIONS,
  type TicketStatus,
} from "@/lib/constants/tickets";
import { ticketService } from "@/features/tickets/services/ticket.service";
import type { Ticket } from "@/lib/types/ticket";
import { getTicketStatusErrorMessage } from "@/lib/utils/api-error";
import { notifyTicketDataChanged } from "@/lib/utils/ticket-events";

const statusLabels: Record<TicketStatus, string> = {
  [TICKET_STATUSES.OPEN]: "Open",
  [TICKET_STATUSES.IN_PROGRESS]: "In Progress",
  [TICKET_STATUSES.RESOLVED]: "Resolved",
};

export function TicketStatusControl({
  ticket,
  onUpdated,
  onUnavailable,
}: {
  ticket: Ticket;
  onUpdated: (ticket: Ticket) => void;
  onUnavailable?: () => void;
}) {
  const [selected, setSelected] = useState<TicketStatus | "">("");
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const updateLock = useRef(false);
  const allowedTransitions = TICKET_STATUS_TRANSITIONS[ticket.status];

  if (!allowedTransitions.length && !feedback) return null;

  const submit = async () => {
    if (
      !selected ||
      updateLock.current ||
      !allowedTransitions.includes(selected)
    )
      return;
    if (
      selected === TICKET_STATUSES.RESOLVED &&
      !window.confirm(
        "Resolve this ticket? The status can’t be moved back by the current workflow.",
      )
    )
      return;

    updateLock.current = true;
    setUpdating(true);
    setFeedback(null);
    let conflictRefreshFailed = false;
    try {
      const updated = await ticketService.updateStatus(ticket._id, {
        status: selected,
      });
      onUpdated(updated);
      setSelected("");
      setFeedback({
        type: "success",
        message: `Ticket status updated to ${statusLabels[updated.status]}.`,
      });
      notifyTicketDataChanged();
    } catch (reason) {
      if (axios.isAxiosError(reason) && reason.response?.status === 409) {
        try {
          const latest = await ticketService.get(ticket._id);
          onUpdated(latest);
          setSelected("");
        } catch (refreshError) {
          conflictRefreshFailed = true;
          if (
            axios.isAxiosError(refreshError) &&
            refreshError.response?.status === 404
          )
            onUnavailable?.();
        }
        notifyTicketDataChanged();
      } else if (
        axios.isAxiosError(reason) &&
        reason.response?.status === 404
      ) {
        onUnavailable?.();
      }
      setFeedback({
        type: "error",
        message: conflictRefreshFailed
          ? "The ticket changed during the update, but its latest status could not be loaded. Try refreshing the ticket."
          : getTicketStatusErrorMessage(reason),
      });
    } finally {
      updateLock.current = false;
      setUpdating(false);
    }
  };

  return (
    <section
      aria-labelledby="ticket-status-control-title"
      className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="ticket-status-control-title"
            className="font-semibold text-[#16263b]"
          >
            Update status
          </h2>
          <p className="mt-1 text-sm text-[#65758b]">
            Current status: {statusLabels[ticket.status]}
          </p>
        </div>
        {allowedTransitions.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="next-ticket-status">
              Next status
            </label>
            <select
              id="next-ticket-status"
              value={selected}
              onChange={(event) =>
                setSelected(event.target.value as TicketStatus | "")
              }
              disabled={updating}
              className="min-h-11 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e] outline-none focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 disabled:opacity-60"
            >
              <option value="">Choose next status</option>
              {allowedTransitions.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void submit()}
              disabled={updating || !selected}
              aria-busy={updating}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updating ? "Updating…" : "Update status"}
            </button>
          </div>
        )}
      </div>
      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border p-3 text-sm ${feedback.type === "error" ? "border-[#f0c7c3] bg-[#fff6f5] text-[#9e2f26]" : "border-[#b9e4dc] bg-[#f1fbf8] text-[#176a55]"}`}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
}
