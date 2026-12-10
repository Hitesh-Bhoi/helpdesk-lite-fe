"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Users } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { UserRoleChangeDialog } from "@/features/users/components/UserRoleChangeDialog";
import { userService } from "@/features/users/services/user.service";
import {
  USER_ROLES,
  USER_ROLE_LABELS,
  type UserRole,
} from "@/lib/constants/roles";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";
import {
  ApiErrorState,
  ComponentLoading,
} from "@/features/shared/components/Feedback";
import type { UserRecord } from "@/lib/types/user";
import { TicketPagination } from "@/features/tickets/components/TicketPagination";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { notifyUserDataChanged } from "@/lib/utils/user-events";

const PAGE_SIZES = [10, 25, 50, 100];
const roles = [
  USER_ROLES.EMPLOYEE,
  USER_ROLES.AGENT,
  USER_ROLES.ADMIN,
] as const;

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function UserManagement() {
  const { user, refreshProfile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const query = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const page = Math.max(1, Number(query.get("page")) || 1);
  const limit = PAGE_SIZES.includes(Number(query.get("limit")))
    ? Number(query.get("limit"))
    : PAGE_SIZES[0];
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [roleSelections, setRoleSelections] = useState<
    Record<string, UserRole>
  >({});
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [activeChange, setActiveChange] = useState<{
    user: UserRecord;
    role: UserRole;
  } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState("");
  const updateLock = useRef(false);
  const sequence = useRef(0);

  const updateQuery = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(queryString);
      Object.entries(updates).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      );
      const serialized = next.toString();
      router.replace(serialized ? `${pathname}?${serialized}` : pathname, {
        scroll: false,
      });
    },
    [pathname, queryString, router],
  );

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++sequence.current;
    setLoading(true);
    setError("");
    void userService
      .list({ page, limit }, controller.signal)
      .then((result) => {
        if (requestId !== sequence.current) return;
        setUsers(result.data);
        setTotalRecords(result.pagination.totalRecords);
        setTotalPages(result.pagination.totalPages);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted || requestId !== sequence.current) return;
        setUsers([]);
        setTotalRecords(0);
        setTotalPages(0);
        setError(
          axios.isAxiosError(reason) && reason.response?.status === 403
            ? "Administrator access is required to manage users."
            : getApiErrorMessage(reason, "Users could not be loaded."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted && requestId === sequence.current)
          setLoading(false);
      });
    return () => controller.abort();
  }, [page, limit, queryString, retry]);

  const closeDialog = () => {
    if (activeChange)
      setRoleSelections((current) => ({
        ...current,
        [activeChange.user._id]: activeChange.user.role,
      }));
    setActiveChange(null);
  };

  const confirmRoleChange = async () => {
    if (!activeChange || updateLock.current) return;
    updateLock.current = true;
    setUpdating(true);
    try {
      const updatedUser = await userService.updateRole(activeChange.user._id, {
        role: activeChange.role,
      });
      setUsers((current) =>
        current.map((entry) =>
          entry._id === updatedUser._id ? updatedUser : entry,
        ),
      );
      setRoleSelections((current) => ({
        ...current,
        [updatedUser._id]: updatedUser.role,
      }));
      setNotice(
        `${updatedUser.name}'s role is now ${USER_ROLE_LABELS[updatedUser.role]}.`,
      );
      notifyUserDataChanged();
      const changedCurrentUser =
        updatedUser._id === user?.id && updatedUser.role !== user.role;
      setActiveChange(null);
      if (changedCurrentUser) {
        try {
          const profile = await refreshProfile();
          router.replace(ROLE_DASHBOARD_ROUTES[profile.role]);
        } catch {
          router.replace(APP_ROUTES.login);
        }
      } else {
        setRetry((value) => value + 1);
      }
    } finally {
      updateLock.current = false;
      setUpdating(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-medium text-[#0f766e]">
          {user?.name
            ? `Welcome back, ${user.name}`
            : "Administrator workspace"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">
          Manage Users
        </h1>
        <p className="mt-2 text-sm text-[#65758b]">
          Review user accounts and update their access roles.
        </p>
      </header>
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#b9e4dc] bg-[#f1fbf8] p-4 text-sm text-[#176a55]"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded px-2 py-1 font-semibold hover:bg-white"
          >
            Dismiss
          </button>
        </div>
      )}
      {error && (
        <ApiErrorState
          message={error}
          onRetry={() => setRetry((value) => value + 1)}
          title="User accounts are unavailable"
        />
      )}
      <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1f5] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#16263b]">User accounts</h2>
            <p className="mt-1 text-xs text-[#65758b]">
              {loading
                ? "Loading users…"
                : `${totalRecords.toLocaleString()} total users`}
            </p>
          </div>
          <label className="text-xs font-medium text-[#65758b]">
            Rows{" "}
            <select
              value={limit}
              onChange={(event) =>
                updateQuery({ limit: event.target.value, page: null })
              }
              className="ml-2 min-h-10 rounded-xl border border-[#dce4ee] bg-white px-3 text-sm text-[#26384e]"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
        </header>
        {loading ? (
          <div className="p-10 text-center">
            <ComponentLoading
              label="Loading users…"
              className="justify-center"
            />
          </div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-[#65758b]">
            User data is unavailable until the request succeeds.
          </div>
        ) : users.length ? (
          <div className="overflow-x-auto">
            <table
              aria-label="User accounts"
              className="w-full min-w-[1050px] text-left"
            >
              <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#65758b]">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    User ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Current role
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Created
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Updated
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1f5]">
                {users.map((entry) => {
                  const selectedRole = roleSelections[entry._id] ?? entry.role;
                  const isCurrentUser = entry._id === user?.id;
                  return (
                    <tr key={entry._id} className="text-sm hover:bg-[#fbfcfe]">
                      <td
                        className="px-5 py-4 font-mono text-xs text-[#65758b]"
                        title={entry._id}
                      >
                        #{entry._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#26384e]">
                        {entry.name}
                        {isCurrentUser && (
                          <span className="ml-2 rounded-full bg-[#e9f5f2] px-2 py-1 text-[10px] font-semibold text-[#0b665f]">
                            You
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-[#52647a]">
                        {entry.email}
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs font-semibold text-[#52647a]">
                          {USER_ROLE_LABELS[entry.role]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#65758b]">
                        {dateLabel(entry.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#65758b]">
                        {dateLabel(entry.updatedAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <label
                            className="sr-only"
                            htmlFor={`role-${entry._id}`}
                          >
                            Select role for {entry.name}
                          </label>
                          <select
                            id={`role-${entry._id}`}
                            value={selectedRole}
                            onChange={(event) =>
                              setRoleSelections((current) => ({
                                ...current,
                                [entry._id]: event.target.value as UserRole,
                              }))
                            }
                            className="min-h-10 rounded-lg border border-[#dce4ee] bg-white px-2 text-xs text-[#26384e] focus:border-[#0f766e] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/10"
                          >
                            {roles.map((role) => (
                              <option key={role} value={role}>
                                {USER_ROLE_LABELS[role]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={selectedRole === entry.role || updating}
                            onClick={() =>
                              setActiveChange({
                                user: entry,
                                role: selectedRole,
                              })
                            }
                            className="min-h-10 rounded-lg border border-[#dce4ee] px-3 text-xs font-semibold text-[#26384e] hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#0f766e] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Change role
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <Users className="mx-auto text-[#65758b]" size={28} />
            <p className="mt-3 font-semibold text-[#52647a]">
              No user accounts found
            </p>
            <p className="mt-1 text-sm text-[#65758b]">
              Registered users will appear here.
            </p>
          </div>
        )}
        {!loading && !error && totalRecords > 0 && (
          <TicketPagination
            page={page}
            totalPages={totalPages}
            totalRecords={totalRecords}
            limit={limit}
            itemLabel="users"
            onPage={(nextPage) => updateQuery({ page: String(nextPage) })}
          />
        )}
      </section>
      <UserRoleChangeDialog
        user={activeChange?.user ?? null}
        nextRole={activeChange?.role ?? null}
        isCurrentUser={Boolean(
          activeChange && activeChange.user._id === user?.id,
        )}
        onClose={closeDialog}
        onConfirm={confirmRoleChange}
      />
    </main>
  );
}
