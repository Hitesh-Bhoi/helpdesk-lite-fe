"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AlertCircle, ClipboardList, Clock3, CheckCircle2, CircleDot, Users, Ticket } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { dashboardService, type AdminDashboardData, type AgentDashboardData, type EmployeeDashboardData } from "@/features/dashboard/services/dashboard.service";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import type { Ticket as TicketModel } from "@/lib/types/ticket";

type DashboardData = EmployeeDashboardData | AgentDashboardData | AdminDashboardData;

function useDashboard<T extends DashboardData>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(() => {
    setLoading(true); setError("");
    void load().then(setData).catch((reason: unknown) => setError(getApiErrorMessage(reason, "Dashboard data is unavailable right now."))).finally(() => setLoading(false));
  }, [load]);
  useEffect(() => { refresh(); }, [refresh]);
  return { data, error, loading, refresh };
}

function MetricCard({ label, value, icon: Icon, tone }: { label: string; value: number | null; icon: LucideIcon; tone: string }) {
  return <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6">
    <div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-[#65758b]">{label}</p><span className={`flex size-10 items-center justify-center rounded-xl ${tone}`}><Icon size={19} aria-hidden="true" /></span></div>
    <p className="mt-5 text-3xl font-semibold tracking-tight text-[#16263b]">{value === null ? "—" : value.toLocaleString()}</p>
  </section>;
}

function Metrics({ children }: { children: ReactNode }) { return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>; }

function DashboardState({ loading, error, onRetry }: { loading: boolean; error: string; onRetry: () => void }) {
  if (loading) return <div role="status" className="rounded-2xl border border-[#e2e8f0] bg-white p-6 text-sm text-[#65758b]">Loading dashboard data…</div>;
  if (!error) return null;
  return <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-[#f0c7c3] bg-[#fff6f5] p-5 sm:flex-row sm:items-center sm:justify-between"><p className="flex items-center gap-2 text-sm text-[#9e2f26]"><AlertCircle size={18} aria-hidden="true" />{error}</p><button onClick={onRetry} className="rounded-lg border border-[#e7b6b1] px-3 py-2 text-sm font-semibold text-[#9e2f26] hover:bg-white">Try again</button></div>;
}

function RecentTickets({ tickets, loading, label = "Recent tickets", failed = false }: { tickets: TicketModel[] | null; loading: boolean; label?: string; failed?: boolean }) {
  return <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
    <div className="border-b border-[#edf1f5] px-5 py-4 sm:px-6"><h2 className="font-semibold text-[#16263b]">{label}</h2><p className="mt-1 text-xs text-[#8291a3]">Latest activity from your ticket queue</p></div>
    {loading ? <p role="status" className="p-6 text-sm text-[#65758b]">Loading recent tickets…</p> : failed ? <p className="p-6 text-sm text-[#8291a3]">Recent ticket activity is unavailable.</p> : !tickets?.length ? <div className="px-6 py-10 text-center"><ClipboardList className="mx-auto text-[#9aa8b8]" size={24} /><p className="mt-3 text-sm font-medium text-[#52647a]">No tickets to show yet</p><p className="mt-1 text-xs text-[#8291a3]">New activity will appear here.</p></div> : <ul className="divide-y divide-[#edf1f5]">{tickets.map((ticket) => <li key={ticket._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#26384e]">{ticket.title}</p><p className="mt-1 text-xs text-[#8291a3]">Updated {new Date(ticket.updatedAt).toLocaleDateString()}</p></div><span className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs font-medium text-[#52647a]">{ticket.status.replace("_", " ")}</span></li>)}</ul>}
  </section>;
}

export function EmployeeDashboard({ name }: { name: string }) {
  const load = useCallback(() => dashboardService.employee(), []);
  const { data, loading, error, refresh } = useDashboard(load);
  return <DashboardFrame name={name} heading="Employee dashboard" subheading="A quick look at your support requests.">
    <DashboardState loading={loading} error={error} onRetry={refresh} />
    {!error && <Metrics><MetricCard label="Total tickets" value={data?.total ?? null} icon={Ticket} tone="bg-[#e9f5f2] text-[#0f766e]" /><MetricCard label="Open" value={data?.open ?? null} icon={CircleDot} tone="bg-[#fff5e8] text-[#b76b12]" /><MetricCard label="In progress" value={data?.inProgress ?? null} icon={Clock3} tone="bg-[#eef2ff] text-[#5367bd]" /><MetricCard label="Resolved" value={data?.resolved ?? null} icon={CheckCircle2} tone="bg-[#edf8f1] text-[#318451]" /></Metrics>}
    <RecentTickets tickets={data?.recent ?? null} loading={loading} failed={Boolean(error)} />
  </DashboardFrame>;
}

export function AgentDashboard({ name }: { name: string }) {
  const load = useCallback(() => dashboardService.agent(), []);
  const { data, loading, error, refresh } = useDashboard(load);
  return <DashboardFrame name={name} heading="Agent dashboard" subheading="Your assigned queue and current workload."><DashboardState loading={loading} error={error} onRetry={refresh} />{!error && <Metrics><MetricCard label="Assigned tickets" value={data?.assigned ?? null} icon={Ticket} tone="bg-[#e9f5f2] text-[#0f766e]" /><MetricCard label="Pending" value={data?.pending ?? null} icon={CircleDot} tone="bg-[#fff5e8] text-[#b76b12]" /><MetricCard label="In progress" value={data?.inProgress ?? null} icon={Clock3} tone="bg-[#eef2ff] text-[#5367bd]" /><MetricCard label="Resolved" value={data?.resolved ?? null} icon={CheckCircle2} tone="bg-[#edf8f1] text-[#318451]" /></Metrics>}<RecentTickets tickets={data?.recent ?? null} loading={loading} label="Recent assigned tickets" failed={Boolean(error)} /></DashboardFrame>;
}

export function AdminDashboard({ name }: { name: string }) {
  const load = useCallback(() => dashboardService.admin(), []);
  const { data, loading, error, refresh } = useDashboard(load);
  return <DashboardFrame name={name} heading="Admin dashboard" subheading="An overview of users and support activity."><DashboardState loading={loading} error={error} onRetry={refresh} />{!error && <Metrics><MetricCard label="Total users" value={data?.users ?? null} icon={Users} tone="bg-[#eef2ff] text-[#5367bd]" /><MetricCard label="Total tickets" value={data?.tickets ?? null} icon={Ticket} tone="bg-[#e9f5f2] text-[#0f766e]" /><MetricCard label="Open" value={data?.open ?? null} icon={CircleDot} tone="bg-[#fff5e8] text-[#b76b12]" /><MetricCard label="Resolved" value={data?.resolved ?? null} icon={CheckCircle2} tone="bg-[#edf8f1] text-[#318451]" /></Metrics>}<RecentTickets tickets={data?.recent ?? null} loading={loading} label="Recent ticket activity" failed={Boolean(error)} /></DashboardFrame>;
}

function DashboardFrame({ name, heading, subheading, action, children }: { name: string; heading: string; subheading: string; action?: ReactNode; children: ReactNode }) {
  return <div className="mx-auto w-full max-w-7xl space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-[#0f766e]">Welcome back, {name}</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">{heading}</h1><p className="mt-2 text-sm text-[#65758b]">{subheading}</p></div>{action}</header>{children}</div>;
}
