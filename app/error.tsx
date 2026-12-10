"use client";

import { UnexpectedError } from "@/features/shared/components/UnexpectedError";

export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <UnexpectedError error={error} retry={retry} />;
}
