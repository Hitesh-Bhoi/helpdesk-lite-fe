"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@/lib/types/user";
import type { LoginInput } from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
interface AuthContextValue { user: User | null; role: User["role"] | null; status: AuthStatus; isLoading: boolean; isAuthenticated: boolean; login(input: LoginInput): Promise<void>; logout(): Promise<void> }
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    authService.me().then((profile) => { if (active) { setUser(profile); setStatus("authenticated"); } })
      .catch(() => { if (active) { setUser(null); setStatus("unauthenticated"); } });
    const unauthorized = () => { setUser(null); setStatus("unauthenticated"); if (!pathname.startsWith("/login") && !pathname.startsWith("/signup")) router.replace(APP_ROUTES.login); };
    const forbidden = () => { if (user) router.replace(ROLE_DASHBOARD_ROUTES[user.role]); };
    window.addEventListener("helpdesk:unauthorized", unauthorized);
    window.addEventListener("helpdesk:forbidden", forbidden);
    return () => { active = false; window.removeEventListener("helpdesk:unauthorized", unauthorized); window.removeEventListener("helpdesk:forbidden", forbidden); };
  }, [pathname, router, user]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await authService.login(input);
    setUser(result.user);
    setStatus("authenticated");
    router.replace(ROLE_DASHBOARD_ROUTES[result.user.role]);
  }, [router]);

  const logout = useCallback(async () => {
    try { await authService.logout(); } finally { setUser(null); setStatus("unauthenticated"); router.replace(APP_ROUTES.login); }
  }, [router]);

  const value = useMemo(() => ({ user, role: user?.role ?? null, status, isLoading: status === "loading", isAuthenticated: status === "authenticated", login, logout }), [user, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
