"use client";

import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { UserManagement } from "@/features/users/components/UserManagement";
import { USER_ROLES } from "@/lib/constants/roles";

export default function AdminUsersPage() {
  return <ProtectedRoute roles={[USER_ROLES.ADMIN]}><AppLayout><UserManagement /></AppLayout></ProtectedRoute>;
}
