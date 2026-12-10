"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { USER_ROLES, USER_ROLE_LABELS, UserRole } from "@/lib/constants/roles";
import type { UserRecord } from "@/lib/types/user";
import { getApiErrorMessage } from "@/lib/utils/api-error";

export function UserRoleChangeDialog({
  user,
  nextRole,
  isCurrentUser,
  onClose,
  onConfirm,
}: {
  user: UserRecord | null;
  nextRole: UserRole | null;
  isCurrentUser: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!user || !nextRole) return;
    setError("");
    setSubmitting(false);
    inFlight.current = false;
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !inFlight.current) closeRef.current();
      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href]",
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
  }, [user?._id, nextRole]);

  if (!user || !nextRole) return null;

  const confirm = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setError("");
    try {
      await onConfirm();
    } catch (reason) {
      setError(
        getApiErrorMessage(reason, "The user's role could not be updated."),
      );
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#16263b]/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="role-change-title"
        aria-describedby="role-change-description"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fff5e8] text-[#a65f0b]">
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <div>
            <h2
              id="role-change-title"
              className="text-lg font-semibold text-[#16263b]"
            >
              Change user role?
            </h2>
            <p
              id="role-change-description"
              className="mt-1 text-sm leading-5 text-[#65758b]"
            >
              This changes the permissions available to this account.
            </p>
          </div>
        </div>
        <dl className="mt-5 space-y-3 rounded-xl bg-[#f8fafc] p-4 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
              User
            </dt>
            <dd className="mt-1 font-medium text-[#26384e]">{user.name}</dd>
            <dd className="text-[#65758b]">{user.email}</dd>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
                Current role
              </dt>
              <dd className="mt-1 text-[#52647a]">
                {USER_ROLE_LABELS[user.role]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#65758b]">
                New role
              </dt>
              <dd className="mt-1 font-semibold text-[#0f766e]">
                {USER_ROLE_LABELS[nextRole]}
              </dd>
            </div>
          </div>
        </dl>
        {isCurrentUser && (
          <p className="mt-4 rounded-lg border border-[#f0c7c3] bg-[#fff6f5] p-3 text-sm text-[#9e2f26]">
            You are changing your own role. If this succeeds, your Admin access
            ends and you’ll be redirected to the dashboard for your new role.
          </p>
        )}
        {user.role === USER_ROLES.ADMIN && nextRole !== USER_ROLES.ADMIN && (
          <p className="mt-3 text-xs leading-5 text-[#65758b]">
            The backend prevents removing the last administrator. If this is the
            final Admin account, the update will be rejected.
          </p>
        )}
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
            ref={cancelRef}
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dce4ee] px-4 text-sm font-semibold text-[#52647a] hover:bg-[#f4f7fb] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void confirm()}
            aria-busy={submitting}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Updating role…" : "Confirm role change"}
          </button>
        </div>
      </section>
    </div>
  );
}
