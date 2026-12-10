"use client";

import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { TicketQueue } from "@/features/tickets/components/TicketQueue";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is for the admin to view tickets that are assigned to them. It uses the TicketQueue component with the assignedOnly prop set to true, which filters the tickets to only show those that are assigned to the admin user. The page is wrapped in a ProtectedRoute component to ensure that only users with the ADMIN role can access it.
export default function AdminAssignedTicketsPage() {
  return (
    <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
      <AppLayout>
        <TicketQueue role={USER_ROLES.ADMIN} assignedOnly />
      </AppLayout>
    </ProtectedRoute>
  );
}
