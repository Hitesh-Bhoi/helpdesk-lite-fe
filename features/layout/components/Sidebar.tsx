"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LifeBuoy, X } from "lucide-react";
import type { UserRole } from "@/lib/constants/roles";
import { ROLE_NAVIGATION } from "@/features/layout/navigation";

interface SidebarProps {
  role: UserRole;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  role,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const navigation = ROLE_NAVIGATION[role];
  const activeHref = [...navigation]
    .sort((left, right) => right.href.length - left.href.length)
    .find((item) => {
      const [itemPath, itemQuery] = item.href.split("?");
      if (itemQuery) {
        const expected = new URLSearchParams(itemQuery);
        return (
          pathname === itemPath &&
          [...expected].every(([key, value]) => searchParams.get(key) === value)
        );
      }
      return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
    })?.href;
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-[#10243a]/50 md:hidden"
        />
      )}
      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#e2e8f0] bg-white transition-transform duration-200 md:sticky md:top-0 md:z-20 md:h-screen md:translate-x-0 ${mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full md:visible"} ${collapsed ? "md:w-[76px]" : "md:w-64"}`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#edf1f5] px-5">
          <Link
            href={ROLE_NAVIGATION[role][0].href}
            onClick={onCloseMobile}
            aria-label="HelpDesk Lite dashboard"
            className="flex items-center gap-3 overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-[#0f766e]"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#0f766e] text-white">
              <LifeBuoy size={21} aria-hidden="true" />
            </span>
            <span
              className={`${collapsed ? "md:hidden" : ""} whitespace-nowrap text-[15px] font-bold tracking-tight text-[#16263b]`}
            >
              HelpDesk <span className="text-[#0f766e]">Lite</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-[#65758b] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e] md:hidden"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <nav
          aria-label={`${role} navigation`}
          className="flex-1 space-y-1 px-3 py-6"
        >
          <p
            className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#65758b] ${collapsed ? "md:hidden" : ""}`}
          >
            {role} menu
          </p>
          {navigation.map(({ label, href, icon: Icon, available }) => {
            const active = activeHref === href;
            const className = `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${collapsed ? "md:justify-center md:px-0" : ""} ${active ? "bg-[#e9f5f2] text-[#0b665f]" : available ? "text-[#52647a] hover:bg-[#f4f7fb] hover:text-[#16263b]" : "cursor-not-allowed text-[#65758b]"}`;
            const content = (
              <>
                <Icon size={19} aria-hidden="true" className="shrink-0" />
                <span className={collapsed ? "md:hidden" : ""}>{label}</span>
              </>
            );
            return available ? (
              <Link
                key={href}
                href={href}
                onClick={onCloseMobile}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? label : undefined}
                title={collapsed ? label : undefined}
                className={`${className} focus-visible:outline-2 focus-visible:outline-[#0f766e]`}
              >
                {content}
              </Link>
            ) : (
              <span
                key={href}
                aria-disabled="true"
                title={`${label} is not available yet`}
                className={className}
              >
                {content}
              </span>
            );
          })}
        </nav>
        <div className="border-t border-[#edf1f5] p-4">
          <p
            className={`text-xs text-[#65758b] ${collapsed ? "md:hidden" : ""}`}
          >
            Support, made simpler.
          </p>
        </div>
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="hidden border-t border-[#edf1f5] px-4 py-3 text-left text-xs font-medium text-[#65758b] hover:bg-[#f8fafc] md:block"
        >
          {collapsed ? "Expand menu" : "Collapse menu"}
        </button>
      </aside>
    </>
  );
}
