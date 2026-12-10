"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";

const roleLabel = { employee: "Employee", agent: "Agent", admin: "Admin" };

export function ProfileDropdown() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outside = (event: MouseEvent) => { if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  if (!user) return null;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <div className="relative" ref={rootRef}>
    <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]">
      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-[#dcefeb] text-xs font-bold text-[#0b665f]">{initials || <UserRound size={17} />}</span>
      <span className="hidden max-w-32 truncate text-sm font-semibold text-[#26384e] sm:block">{user.name}</span><ChevronDown size={15} className="text-[#65758b]" aria-hidden="true" />
    </button>
    {open && <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#e2e8f0] bg-white p-2 shadow-[0_16px_44px_rgba(20,40,65,0.16)]">
      <div className="border-b border-[#edf1f5] px-3 py-3"><p className="truncate text-sm font-semibold text-[#16263b]">{user.name}</p><p className="mt-1 truncate text-xs text-[#65758b]">{user.email}</p><p className="mt-2 inline-flex rounded-full bg-[#e9f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#0b665f]">{roleLabel[user.role]}</p></div>
      <button role="menuitem" onClick={() => { setOpen(false); void logout(); }} className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-[#9e2f26] hover:bg-[#fff6f5] focus-visible:outline-2 focus-visible:outline-[#0f766e]"><LogOut size={16} aria-hidden="true" />Sign out</button>
    </div>}
  </div>;
}
