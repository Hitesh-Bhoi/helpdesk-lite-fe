"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { onTicketDataChanged } from "@/lib/utils/ticket-events";
import { onUserDataChanged } from "@/lib/utils/user-events";
import type { AdminDashboardData, AgentDashboardData, EmployeeDashboardData } from "@/features/dashboard/services/dashboard.service";

type DashboardData = EmployeeDashboardData | AgentDashboardData | AdminDashboardData;

export function useDashboard<T extends DashboardData>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);
  const mounted = useRef(false);
  const refresh = useCallback(() => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");
    setData(null);
    void load()
      .then((result) => { if (mounted.current && requestId.current === currentRequest) setData(result); })
      .catch((reason: unknown) => {
        if (!mounted.current || requestId.current !== currentRequest) return;
        setData(null);
        setError(getApiErrorMessage(reason, "Dashboard data is unavailable right now."));
      })
      .finally(() => { if (mounted.current && requestId.current === currentRequest) setLoading(false); });
  }, [load]);
  useEffect(() => {
    mounted.current = true;
    refresh();
    const unsubscribeTickets = onTicketDataChanged(refresh);
    const unsubscribeUsers = onUserDataChanged(refresh);
    return () => { mounted.current = false; requestId.current += 1; unsubscribeTickets(); unsubscribeUsers(); };
  }, [refresh]);
  return { data, error, loading, refresh };
}
