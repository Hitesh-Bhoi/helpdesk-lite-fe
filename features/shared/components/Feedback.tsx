import Link from "next/link";
import { AlertCircle, Ban, Inbox, LoaderCircle, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { APP_ROUTES } from "@/lib/constants/routes";

const panel = "rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm";

export function PageLoading({ label = "Loading page…" }: { label?: string }) {
  return (
    <main className="mx-auto flex min-h-[45vh] w-full max-w-7xl items-center justify-center p-6">
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 text-sm text-[#65758b]"
      >
        <LoaderCircle
          className="animate-spin text-[#0f766e]"
          size={20}
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
    </main>
  );
}

export function ComponentLoading({
  label = "Loading…",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-2 text-sm text-[#65758b] ${className}`}
    >
      <LoaderCircle
        className="animate-spin text-[#0f766e]"
        size={17}
        aria-hidden="true"
      />
      {label}
    </div>
  );
}

export function Skeleton({ className = "h-5 w-full" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-lg bg-[#e9eef4] ${className}`}
    />
  );
}

export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={panel}>
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-6 h-9 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`${panel} py-10 text-center`}>
      <Inbox className="mx-auto text-[#65758b]" size={26} aria-hidden="true" />
      <h2 className="mt-3 font-semibold text-[#26384e]">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-[#65758b]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NoResults({
  title = "No results found",
  description = "Try changing your search or filters.",
  onClear,
}: {
  title?: string;
  description?: string;
  onClear?: () => void;
}) {
  return (
    <div className={`${panel} py-10 text-center`}>
      <SearchX
        className="mx-auto text-[#65758b]"
        size={26}
        aria-hidden="true"
      />
      <h2 className="mt-3 font-semibold text-[#26384e]">{title}</h2>
      <p className="mt-1 text-sm text-[#65758b]">{description}</p>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-4 text-sm font-semibold text-[#0f766e] hover:underline focus-visible:outline-2 focus-visible:outline-[#0f766e]"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export function ApiErrorState({
  message = "The information could not be loaded.",
  onRetry,
  title = "Something went wrong",
}: {
  message?: string;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-[#f0c7c3] bg-[#fff6f5] p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 shrink-0 text-[#9e2f26]"
          size={19}
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-semibold text-[#84261f]">{title}</h2>
          <p className="mt-1 text-sm text-[#9e2f26]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-10 shrink-0 rounded-lg border border-[#e7b6b1] px-3 text-sm font-semibold text-[#9e2f26] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#9e2f26]"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function AccessDenied({
  message = "Your account does not have permission to view this page.",
  href = APP_ROUTES.home,
}: {
  message?: string;
  href?: string;
}) {
  return (
    <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center justify-center p-6">
      <section role="alert" className={`${panel} w-full text-center`}>
        <Ban className="mx-auto text-[#b76b12]" size={30} aria-hidden="true" />
        <h1 className="mt-4 text-xl font-semibold text-[#16263b]">
          Access denied
        </h1>
        <p className="mt-2 text-sm text-[#65758b]">{message}</p>
        <Link
          href={href}
          className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
        >
          Go back
        </Link>
      </section>
    </main>
  );
}

export function ResourceNotFound({
  title = "Page not found",
  description = "The page may have moved or no longer exists.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center justify-center p-6">
      <section className={`${panel} w-full text-center`}>
        <h1 className="text-2xl font-semibold text-[#16263b]">404</h1>
        <p className="mt-2 font-medium text-[#26384e]">{title}</p>
        <p className="mt-1 text-sm text-[#65758b]">{description}</p>
        <Link
          href={APP_ROUTES.home}
          className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b625c]"
        >
          Return to HelpDesk Lite
        </Link>
      </section>
    </main>
  );
}
