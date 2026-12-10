"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@/lib/types/user";
import type { LoginInput } from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
interface AuthContextValue {
  user: User | null;
  role: User["role"] | null;
  status: AuthStatus;
  isLoading: boolean;
  isAuthenticated: boolean;
  login(input: LoginInput): Promise<void>;
  logout(): Promise<void>;
  refreshProfile(): Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const router = useRouter();
  const pathname = usePathname();

  const updateUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    setStatus(nextUser ? "authenticated" : "unauthenticated");
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.me();
    updateUser(profile);
    return profile;
  }, [updateUser]);

  useEffect(() => {
    let active = true;
    authService.me()
      .then((profile) => { if (active) updateUser(profile); })
      .catch(() => { if (active) updateUser(null); });
    return () => { active = false; };
  }, [updateUser]);

  useEffect(() => {
    const unauthorized = () => {
      updateUser(null);
      if (!pathname.startsWith(APP_ROUTES.login) && !pathname.startsWith(APP_ROUTES.signup)) router.replace(APP_ROUTES.login);
    };
    const forbidden = () => {
      // Refresh the authoritative role after a denial; admins can change roles while a user is signed in.
      void authService.me().then(updateUser).catch(() => updateUser(null));
    };
    window.addEventListener("helpdesk:unauthorized", unauthorized);
    window.addEventListener("helpdesk:forbidden", forbidden);
    return () => {
      window.removeEventListener("helpdesk:unauthorized", unauthorized);
      window.removeEventListener("helpdesk:forbidden", forbidden);
    };
  }, [pathname, router, updateUser]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await authService.login(input);
    updateUser(result.user);
    router.replace(ROLE_DASHBOARD_ROUTES[result.user.role]);
  }, [router, updateUser]);

  const logout = useCallback(async () => {
    try { await authService.logout(); }
    finally { updateUser(null); router.replace(APP_ROUTES.login); }
  }, [router, updateUser]);

  const value = useMemo(() => ({ user, role: user?.role ?? null, status, isLoading: status === "loading", isAuthenticated: status === "authenticated", login, logout, refreshProfile }), [user, status, login, logout, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
