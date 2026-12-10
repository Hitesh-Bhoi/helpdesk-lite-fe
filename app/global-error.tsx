"use client";

import "./globals.css";
import { UnexpectedError } from "@/features/shared/components/UnexpectedError";

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <html lang="en"><body className="min-h-screen bg-[#f4f7fb] text-[#16263b]"><UnexpectedError error={error} retry={retry} /></body></html>;
}
