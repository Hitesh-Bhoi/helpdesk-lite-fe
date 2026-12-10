"use client";

import { useEffect } from "react";
import { ApiErrorState } from "@/features/shared/components/Feedback";

export function UnexpectedError({
  retry,
  error,
}: {
  retry: () => void;
  error?: unknown;
}) {
  useEffect(() => {
    // Keep diagnostics in the browser console without rendering exception details to users.
    if (error)
      console.error(
        "HelpDesk Lite encountered an unexpected application error.",
      );
  }, [error]);
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center p-6">
      <ApiErrorState
        title="We hit an unexpected problem"
        message="The page couldn’t be displayed. Try again, or return to the previous page."
        onRetry={retry}
      />
    </main>
  );
}
