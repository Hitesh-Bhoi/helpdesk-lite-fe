"use client";

import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AgentTicketsContent } from "@/features/tickets/components/AgentTicketList";
import { USER_ROLES } from "@/lib/constants/roles";

export default function AgentAssignedTicketsPage() {
  return <ProtectedRoute roles={[USER_ROLES.AGENT]}><AppLayout><AgentTicketsContent assignedOnly /></AppLayout></ProtectedRoute>;
}
