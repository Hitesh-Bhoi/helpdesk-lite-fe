"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { ROLE_NAVIGATION } from "@/features/layout/navigation";
import { Sidebar } from "@/features/layout/components/Sidebar";
import { Topbar } from "@/features/layout/components/Topbar";
import { Footer } from "@/features/layout/components/Footer";

// This component provides a consistent layout for the application, including a sidebar, topbar, and footer. It uses the useAuth hook to retrieve the authenticated user's role and the usePathname hook to determine the current route. The layout adjusts based on the user's role and the current path, displaying the appropriate title in the topbar. It also manages the state for sidebar collapse and mobile view toggling, ensuring a responsive design. The children prop allows for rendering different content within the layout while maintaining a consistent structure across pages.
export function AppLayout({ children }: { children: ReactNode }) {
  const { role } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileOpen(false);
      document.getElementById("mobile-sidebar-toggle")?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);
  if (!role) return null;
  const title =
    ROLE_NAVIGATION[role].find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    )?.label ?? "Dashboard";
  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#f4f7fb]">
      <Sidebar
        role={role}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          mobileOpen={mobileOpen}
          collapsed={collapsed}
          onToggleSidebar={() => {
            if (window.matchMedia("(min-width: 768px)").matches)
              setCollapsed((value) => !value);
            else setMobileOpen((value) => !value);
          }}
        />
        <div className="w-full min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
        <Footer />
      </div>
    </div>
  );
}
