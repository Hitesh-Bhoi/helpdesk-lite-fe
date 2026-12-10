"use client";

import type { TicketComment } from "@/lib/types/ticket";
import {
  ApiErrorState,
  ComponentLoading,
  EmptyState,
} from "@/features/shared/components/Feedback";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

export function CommentList({
  comments,
  loading,
  error,
  hasMore,
  loadingMore,
  onRetry,
  onLoadMore,
}: {
  comments: TicketComment[];
  loading: boolean;
  error: string;
  hasMore: boolean;
  loadingMore: boolean;
  onRetry: () => void;
  onLoadMore: () => void;
}) {
  return (
    <section
      aria-labelledby="conversation-heading"
      className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm"
    >
      <div className="border-b border-[#edf1f5] px-5 py-4 sm:px-6">
        <h2 id="conversation-heading" className="font-semibold text-[#16263b]">
          Conversation
        </h2>
        <p className="mt-1 text-xs text-[#65758b]">
          Updates and replies on this ticket
        </p>
      </div>
      {loading ? (
        <div className="p-6">
          <ComponentLoading label="Loading comments…" />
        </div>
      ) : error ? (
        <div className="p-4">
          <ApiErrorState
            title="Conversation is unavailable"
            message={error}
            onRetry={onRetry}
          />
        </div>
      ) : comments.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No comments yet"
            description="Add a reply to start the conversation."
          />
        </div>
      ) : (
        <>
          <ol className="divide-y divide-[#edf1f5]">
            {comments.map((comment) => {
              const author =
                typeof comment.author === "string" ? null : comment.author;
              const role = author?.role
                ? author.role[0].toUpperCase() + author.role.slice(1)
                : "User";
              return (
                <li key={comment._id} className="px-5 py-5 sm:px-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="text-sm font-semibold text-[#26384e]">
                      {author?.name || "Support user"}
                      <span className="ml-2 rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#65758b]">
                        {role}
                      </span>
                    </p>
                    <time
                      dateTime={comment.createdAt}
                      className="text-xs text-[#65758b]"
                    >
                      {formatDate(comment.createdAt)}
                    </time>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#52647a]">
                    {comment.content}
                  </p>
                </li>
              );
            })}
          </ol>
          {hasMore && (
            <div className="border-t border-[#edf1f5] px-5 py-4 text-center sm:px-6">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="rounded-lg border border-[#dce4ee] px-4 py-2 text-sm font-semibold text-[#26384e] hover:bg-[#f4f7fb] disabled:opacity-60"
              >
                {loadingMore ? "Loading…" : "Load older comments"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
