"use client";

import { Menu } from "lucide-react";
import { ProfileDropdown } from "@/features/layout/components/ProfileDropdown";

export function Topbar({
  title,
  mobileOpen,
  collapsed,
  onToggleSidebar,
}: {
  title: string;
  mobileOpen: boolean;
  collapsed: boolean;
  onToggleSidebar: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-[#e2e8f0] bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          id="mobile-sidebar-toggle"
          type="button"
          onClick={onToggleSidebar}
          aria-label={
            mobileOpen ? "Close navigation sidebar" : "Open navigation sidebar"
          }
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-[#52647a] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e] md:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <button
          id="desktop-sidebar-toggle"
          type="button"
          onClick={onToggleSidebar}
          aria-label={
            collapsed
              ? "Expand navigation sidebar"
              : "Collapse navigation sidebar"
          }
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          className="hidden size-10 shrink-0 items-center justify-center rounded-xl text-[#52647a] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e] md:flex"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#26384e]">
            {title}
          </p>
          <p className="hidden text-xs text-[#65758b] sm:block">
            HelpDesk Lite workspace
          </p>
        </div>
      </div>
      <ProfileDropdown />
    </header>
  );
}
