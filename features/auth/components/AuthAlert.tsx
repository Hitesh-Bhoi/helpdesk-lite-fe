import type { ReactNode } from "react";

interface AuthAlertProps {
  children: ReactNode;
}

export function AuthAlert({ children }: AuthAlertProps) {
  return <div role="alert" className="rounded-xl border border-[#f0c7c3] bg-[#fff6f5] px-4 py-3 text-sm leading-5 text-[#9e2f26]">{children}</div>;
}
