"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { UserRole } from "@/lib/constants/roles";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";
import { useAuth } from "@/features/auth/AuthProvider";

export function ProtectedRoute({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`${APP_ROUTES.login}?next=${encodeURIComponent(pathname)}`);
    else if (status === "authenticated" && user && !roles.includes(user.role)) router.replace(ROLE_DASHBOARD_ROUTES[user.role]);
  }, [status, user, roles, pathname, router]);
  if (status !== "authenticated" || !user || !roles.includes(user.role)) return <div className="p-8 text-center text-sm text-[#65758b]" role="status">Checking your access…</div>;
  return children;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  useEffect(() => { if (status === "authenticated" && user) router.replace(ROLE_DASHBOARD_ROUTES[user.role]); }, [status, user, router]);
  if (status === "loading" || status === "authenticated") return <div className="p-8 text-center text-sm text-[#65758b]" role="status">Loading…</div>;
  return children;
}
