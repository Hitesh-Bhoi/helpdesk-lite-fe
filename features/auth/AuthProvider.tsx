"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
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

// This component provides authentication context to its children components. It manages the user's authentication state, including the current user, their role, and the authentication status. The AuthProvider handles login, logout, and profile refresh operations, ensuring that the user's session is correctly managed. It also listens for unauthorized and forbidden events to update the user's state accordingly. The context value is memoized to optimize performance and prevent unnecessary re-renders of child components that consume the context.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  // Invalidates profile responses that finish after logout, login, or a newer profile refresh.
  const sessionVersion = useRef(0);
  const logoutInProgress = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const updateUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    setStatus(nextUser ? "authenticated" : "unauthenticated");
  }, []);

  const refreshProfile = useCallback(async () => {
    const requestVersion = ++sessionVersion.current;
    try {
      const profile = await authService.me();
      if (requestVersion !== sessionVersion.current)
        throw new Error("Session changed during profile refresh.");
      updateUser(profile);
      return profile;
    } catch (error) {
      if (requestVersion === sessionVersion.current) updateUser(null);
      throw error;
    }
  }, [updateUser]);

  useEffect(() => {
    let active = true;
    const requestVersion = ++sessionVersion.current;
    authService
      .me()
      .then((profile) => {
        if (active && requestVersion === sessionVersion.current)
          updateUser(profile);
      })
      .catch(() => {
        if (active && requestVersion === sessionVersion.current)
          updateUser(null);
      });
    return () => {
      active = false;
      if (requestVersion === sessionVersion.current)
        sessionVersion.current += 1;
    };
  }, [updateUser]);

  useEffect(() => {
    const unauthorized = () => {
      sessionVersion.current += 1;
      logoutInProgress.current = false;
      updateUser(null);
      if (
        !pathname.startsWith(APP_ROUTES.login) &&
        !pathname.startsWith(APP_ROUTES.signup)
      )
        router.replace(APP_ROUTES.login);
    };
    const forbidden = () => {
      // Refresh the authoritative role after a denial; admins can change roles while a user is signed in.
      if (logoutInProgress.current) return;
      void refreshProfile().catch(() => {});
    };
    window.addEventListener("helpdesk:unauthorized", unauthorized);
    window.addEventListener("helpdesk:forbidden", forbidden);
    return () => {
      window.removeEventListener("helpdesk:unauthorized", unauthorized);
      window.removeEventListener("helpdesk:forbidden", forbidden);
    };
  }, [pathname, router, refreshProfile, updateUser]);

  const login = useCallback(
    async (input: LoginInput) => {
      logoutInProgress.current = false;
      const requestVersion = ++sessionVersion.current;
      const result = await authService.login(input);
      if (requestVersion !== sessionVersion.current) return;
      updateUser(result.user);
      router.replace(ROLE_DASHBOARD_ROUTES[result.user.role]);
    },
    [router, updateUser],
  );

  const logout = useCallback(async () => {
    logoutInProgress.current = true;
    const requestVersion = ++sessionVersion.current;
    try {
      await authService.logout();
    } finally {
      if (requestVersion === sessionVersion.current) {
        logoutInProgress.current = false;
        updateUser(null);
        router.replace(APP_ROUTES.login);
      }
    }
  }, [router, updateUser]);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      status,
      isLoading: status === "loading",
      isAuthenticated: status === "authenticated",
      login,
      logout,
      refreshProfile,
    }),
    [user, status, login, logout, refreshProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
