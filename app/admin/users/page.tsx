"use client";

import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { UserManagement } from "@/features/users/components/UserManagement";
import { USER_ROLES } from "@/lib/constants/roles";

// This page is protected and only accessible to users with the "admin" role.
export default function AdminUsersPage() {
  return (
    <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
      <AppLayout>
        <UserManagement />
      </AppLayout>
    </ProtectedRoute>
  );
}
