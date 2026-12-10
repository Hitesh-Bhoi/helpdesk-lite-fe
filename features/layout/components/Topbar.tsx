"use client";

import { Menu } from "lucide-react";
import { ProfileDropdown } from "@/features/layout/components/ProfileDropdown";

export function Topbar({ title, onToggleSidebar }: { title: string; onToggleSidebar: () => void }) {
  return <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-[#e2e8f0] bg-white/95 px-4 backdrop-blur sm:px-6">
    <div className="flex min-w-0 items-center gap-3">
      <button type="button" onClick={onToggleSidebar} aria-label="Toggle sidebar" className="flex size-10 shrink-0 items-center justify-center rounded-xl text-[#52647a] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]"><Menu size={20} aria-hidden="true" /></button>
      <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#26384e]">{title}</p><p className="hidden text-xs text-[#9aa8b8] sm:block">HelpDesk Lite workspace</p></div>
    </div>
    <ProfileDropdown />
  </header>;
}
