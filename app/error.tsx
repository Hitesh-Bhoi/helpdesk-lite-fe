"use client";

import { UnexpectedError } from "@/features/shared/components/UnexpectedError";

// This component handles errors that occur in the application. It receives an error object and a retry function as props. The error object contains information about the error, and the retry function can be called to attempt to recover from the error. The component renders the UnexpectedError component, passing the error and retry function to it for display and handling.
export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <UnexpectedError error={error} retry={retry} />;
}
