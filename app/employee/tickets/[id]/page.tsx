import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketDetails } from "@/features/tickets/components/TicketDetails";
import { USER_ROLES } from "@/lib/constants/roles";

export default async function EmployeeTicketDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProtectedRoute roles={[USER_ROLES.EMPLOYEE]}><AppLayout><TicketDetails key={id} ticketId={id} /></AppLayout></ProtectedRoute>;
}
