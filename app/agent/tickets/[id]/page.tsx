import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketDetails } from "@/features/tickets/components/TicketDetails";
import { USER_ROLES } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";

// This page is for the agent to view the details of a specific ticket. It uses the TicketDetails component and passes the ticketId as a prop. The page is wrapped in a ProtectedRoute component to ensure that only users with the AGENT role can access it.
export default async function AgentTicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute roles={[USER_ROLES.AGENT]}>
      <AppLayout>
        <TicketDetails
          key={id}
          ticketId={id}
          backHref={APP_ROUTES.agentTickets}
          workspaceLabel="Agent workspace"
        />
      </AppLayout>
    </ProtectedRoute>
  );
}
