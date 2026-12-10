import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketDetails } from "@/features/tickets/components/TicketDetails";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is for the employee to view the details of a specific ticket. It uses the TicketDetails component, passing the ticketId from the route parameters. The page is wrapped in a ProtectedRoute component to ensure that only users with the EMPLOYEE role can access it.
export default async function EmployeeTicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute roles={[USER_ROLES.EMPLOYEE]}>
      <AppLayout>
        <TicketDetails key={id} ticketId={id} />
      </AppLayout>
    </ProtectedRoute>
  );
}
