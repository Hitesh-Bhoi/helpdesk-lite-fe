"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { onTicketDataChanged } from "@/lib/utils/ticket-events";
import { onUserDataChanged } from "@/lib/utils/user-events";
import type { AdminDashboardData, AgentDashboardData, EmployeeDashboardData } from "@/features/dashboard/services/dashboard.service";

type DashboardData = EmployeeDashboardData | AgentDashboardData | AdminDashboardData;
type DashboardLoader<T extends DashboardData> = (signal: AbortSignal) => Promise<T>;

export function useDashboard<T extends DashboardData>(load: DashboardLoader<T>, options: { watchUsers?: boolean } = {}) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);
  const activeRequest = useRef<AbortController | null>(null);
  const refresh = useCallback(() => {
    const currentRequest = ++requestId.current;
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    setError("");
    setData(null);
    void load(controller.signal)
      .then((result) => { if (requestId.current === currentRequest) setData(result); })
      .catch((reason: unknown) => {
        if (controller.signal.aborted || requestId.current !== currentRequest) return;
        setData(null);
        setError(getApiErrorMessage(reason, "Dashboard data is unavailable right now."));
      })
      .finally(() => { if (requestId.current === currentRequest) setLoading(false); });
  }, [load]);
  useEffect(() => {
    refresh();
    const unsubscribeTickets = onTicketDataChanged(refresh);
    const unsubscribeUsers = options.watchUsers ? onUserDataChanged(refresh) : () => {};
    return () => {
      requestId.current += 1;
      activeRequest.current?.abort();
      unsubscribeTickets();
      unsubscribeUsers();
    };
  }, [refresh, options.watchUsers]);
  return { data, error, loading, refresh };
}
