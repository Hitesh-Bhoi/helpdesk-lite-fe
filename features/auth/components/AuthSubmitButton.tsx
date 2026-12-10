import type { ReactNode } from "react";

interface AuthSubmitButtonProps {
  children: ReactNode;
  pending: boolean;
  pendingText: string;
}

export function AuthSubmitButton({ children, pending, pendingText }: AuthSubmitButtonProps) {
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] disabled:cursor-not-allowed disabled:opacity-65">
      {pending && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      <span>{pending ? pendingText : children}</span>
    </button>
  );
}
