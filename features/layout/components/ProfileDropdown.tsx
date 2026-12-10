"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { USER_ROLE_LABELS } from "@/lib/constants/roles";

// This function takes a user's full name as input and returns their initials. It splits the name into parts, filters out any empty strings, and then takes the first character of the first two parts (if available). The initials are then joined together and converted to uppercase. If the name is empty or only contains whitespace, it returns an empty string.
function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  return parts
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("")
    .toLocaleUpperCase();
}

export function ProfileDropdown() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      )
        setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  if (!user) return null;
  const initials = getInitials(user.name);

  const signOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      /* AuthProvider clears local auth state and redirects even if the API logout request fails. */
    }
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Profile menu for ${user.name}`}
        aria-haspopup="menu"
        aria-controls="profile-menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
      >
        <span
          aria-label={
            initials ? `${user.name} initials ${initials}` : "User avatar"
          }
          role="img"
          className="flex size-9 items-center justify-center rounded-full bg-[#dcefeb] text-xs font-bold text-[#0b665f]"
        >
          {initials || <UserRound size={17} aria-hidden="true" />}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-semibold text-[#26384e] sm:block">
          {user.name}
        </span>
        <ChevronDown size={15} className="text-[#65758b]" aria-hidden="true" />
      </button>
      {open && (
        <div
          id="profile-menu"
          aria-label="Account menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#e2e8f0] bg-white p-2 shadow-[0_16px_44px_rgba(20,40,65,0.16)]"
        >
          <div
            role="group"
            aria-label="Signed-in account"
            className="border-b border-[#edf1f5] px-3 py-3"
          >
            <p className="truncate text-sm font-semibold text-[#16263b]">
              {user.name}
            </p>
            <p className="mt-1 truncate text-xs text-[#65758b]">{user.email}</p>
            <p className="mt-2 inline-flex rounded-full bg-[#e9f5f2] px-2.5 py-1 text-[11px] font-semibold text-[#0b665f]">
              {USER_ROLE_LABELS[user.role]}
            </p>
          </div>
          <button
            type="button"
            disabled={loggingOut}
            onClick={() => void signOut()}
            aria-busy={loggingOut}
            className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-[#9e2f26] hover:bg-[#fff6f5] focus-visible:outline-2 focus-visible:outline-[#0f766e] disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut size={16} aria-hidden="true" />
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
