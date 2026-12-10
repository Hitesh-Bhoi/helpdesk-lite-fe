import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketDetails } from "@/features/tickets/components/TicketDetails";
import { USER_ROLES } from "@/lib/constants/roles";
import { APP_ROUTES } from "@/lib/constants/routes";

export default async function AdminTicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
      <AppLayout>
        <TicketDetails
          key={id}
          ticketId={id}
          backHref={APP_ROUTES?.adminTickets as string}
          workspaceLabel="Administrator workspace"
        />
      </AppLayout>
    </ProtectedRoute>
  );
}
