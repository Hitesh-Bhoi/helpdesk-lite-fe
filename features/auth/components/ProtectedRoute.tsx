"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { UserRole } from "@/lib/constants/roles";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";
import { useAuth } from "@/features/auth/AuthProvider";
import { AccessDenied, PageLoading } from "@/features/shared/components/Feedback";

export function ProtectedRoute({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const role = user?.role ?? null;
  const allowed = role !== null && roles.includes(role);
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`${APP_ROUTES.login}?next=${encodeURIComponent(pathname)}`);
    else if (status === "authenticated" && role && !allowed) router.replace(ROLE_DASHBOARD_ROUTES[role]);
  }, [status, role, allowed, pathname, router]);
  if (status === "loading") return <PageLoading label="Checking your session…" />;
  if (status !== "authenticated" || !user) return <PageLoading label="Taking you to sign in…" />;
  if (!allowed) return <AccessDenied message="You’re signed in, but this area is for a different role." href={ROLE_DASHBOARD_ROUTES[user.role]} />;
  return children;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const role = user?.role;
  useEffect(() => { if (status === "authenticated" && role) router.replace(ROLE_DASHBOARD_ROUTES[role]); }, [status, role, router]);
  if (status === "loading" || status === "authenticated") return <PageLoading label="Loading your session…" />;
  return children;
}
