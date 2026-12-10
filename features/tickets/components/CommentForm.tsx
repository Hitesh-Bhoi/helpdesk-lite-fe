"use client";

import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  createCommentSchema,
  type CreateCommentFormInput,
} from "@/features/tickets/schemas/comment.schema";
import { ticketService } from "@/features/tickets/services/ticket.service";
import type { TicketComment } from "@/lib/types/ticket";
import { getApiErrorMessage } from "@/lib/utils/api-error";

export function CommentForm({
  ticketId,
  onCommentAdded,
}: {
  ticketId: string;
  onCommentAdded: (comment: TicketComment) => void;
}) {
  const submitting = useRef(false);
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCommentFormInput>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: { content: "" },
  });

  const submit = handleSubmit(async ({ content }) => {
    if (submitting.current) return;
    submitting.current = true;
    setApiError("");
    try {
      const comment = await ticketService.addComment(ticketId, {
        content: content.trim(),
      });
      onCommentAdded(comment);
      reset({ content: "" });
    } catch (error) {
      setApiError(
        getApiErrorMessage(
          error,
          "Your comment could not be added. Please try again.",
        ),
      );
    } finally {
      submitting.current = false;
    }
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6"
    >
      <label
        htmlFor="comment-content"
        className="text-sm font-semibold text-[#26384e]"
      >
        Add a comment
      </label>
      <textarea
        id="comment-content"
        rows={4}
        maxLength={5000}
        placeholder="Write a reply…"
        aria-invalid={Boolean(errors.content)}
        aria-describedby={errors.content ? "comment-error" : "comment-hint"}
        {...register("content")}
        className={`mt-2 block w-full resize-y rounded-xl border px-4 py-3 text-sm text-[#16263b] outline-none placeholder:text-[#65758b] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 ${errors.content ? "border-[#c2413b]" : "border-[#dce4ee]"}`}
      />
      {errors.content ? (
        <p id="comment-error" className="mt-1.5 text-xs text-[#b42318]">
          {errors.content.message}
        </p>
      ) : (
        <p id="comment-hint" className="mt-1.5 text-xs text-[#65758b]">
          Required, up to 5,000 characters.
        </p>
      )}
      {apiError && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-[#f0c7c3] bg-[#fff6f5] p-3 text-sm text-[#9e2f26]"
        >
          {apiError}
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0f766e] px-5 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Sending…" : "Send comment"}
        </button>
      </div>
    </form>
  );
}
