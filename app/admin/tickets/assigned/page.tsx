"use client";

import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketQueue } from "@/features/tickets/components/TicketQueue";
import { USER_ROLES } from "@/lib/constants/roles";

export default function AdminAssignedTicketsPage() {
  return <ProtectedRoute roles={[USER_ROLES.ADMIN]}><AppLayout><TicketQueue role={USER_ROLES.ADMIN} assignedOnly /></AppLayout></ProtectedRoute>;
}
