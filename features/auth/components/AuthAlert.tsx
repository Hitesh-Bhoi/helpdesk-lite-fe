import type { ReactNode } from "react";

interface AuthAlertProps {
  children: ReactNode;
}

 // This component displays an alert message related to authentication processes, such as login or registration errors. It accepts children as a prop, which allows for flexible content to be displayed within the alert. The alert is styled with a border and background color to visually indicate an error or important message to the user.
export function AuthAlert({ children }: AuthAlertProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#f0c7c3] bg-[#fff6f5] px-4 py-3 text-sm leading-5 text-[#9e2f26]"
    >
      {children}
    </div>
  );
}
