"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { onTicketDataChanged } from "@/lib/utils/ticket-events";
import { onUserDataChanged } from "@/lib/utils/user-events";
import type { AdminDashboardData, AgentDashboardData, EmployeeDashboardData } from "@/features/dashboard/services/dashboard.service";

type DashboardData = EmployeeDashboardData | AgentDashboardData | AdminDashboardData;

export function useDashboard<T extends DashboardData>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(() => {
    setLoading(true);
    setError("");
    void load()
      .then(setData)
      .catch((reason: unknown) => setError(getApiErrorMessage(reason, "Dashboard data is unavailable right now.")))
      .finally(() => setLoading(false));
  }, [load]);
  useEffect(() => {
    refresh();
    const unsubscribeTickets = onTicketDataChanged(refresh);
    const unsubscribeUsers = onUserDataChanged(refresh);
    return () => { unsubscribeTickets(); unsubscribeUsers(); };
  }, [refresh]);
  return { data, error, loading, refresh };
}
