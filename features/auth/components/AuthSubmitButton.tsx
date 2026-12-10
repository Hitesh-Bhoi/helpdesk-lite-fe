import type { ReactNode } from "react";

interface AuthSubmitButtonProps {
  children: ReactNode;
  pending: boolean;
  pendingText: string;
  tone?: "teal" | "blue";
}

// This component represents a submit button for authentication forms, such as login or registration. It accepts props for the button's children (content), pending state, pending text, and an optional tone for styling. The button displays a loading spinner when in a pending state and is disabled to prevent multiple submissions. The tone prop allows for different color schemes based on the context in which the button is used.
export function AuthSubmitButton({
  children,
  pending,
  pendingText,
  tone = "teal",
}: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-65 ${tone === "blue" ? "bg-[#084bd8] hover:bg-[#073fb7] focus-visible:outline-[#084bd8]" : "bg-[#0f766e] hover:bg-[#0b625c] focus-visible:outline-[#0f766e]"}`}
    >
      {pending && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      <span>{pending ? pendingText : children}</span>
    </button>
  );
}
