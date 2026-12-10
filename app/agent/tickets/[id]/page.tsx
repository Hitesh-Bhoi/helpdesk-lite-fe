"use client";

import { useParams } from "next/navigation";
import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketDetails } from "@/features/tickets/components/TicketDetails";
import { USER_ROLES } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";

export default function AgentTicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return <ProtectedRoute roles={[USER_ROLES.AGENT]}><AppLayout><TicketDetails key={id} ticketId={id} backHref={APP_ROUTES.agentTickets} workspaceLabel="Agent workspace" allowDelete={false} allowAssignment /></AppLayout></ProtectedRoute>;
}
