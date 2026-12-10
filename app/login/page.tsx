import type { Metadata } from "next";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { GuestOnly } from "@/features/auth/components/ProtectedRoute";

export const metadata: Metadata = {
  title: "Sign in | HelpDesk Lite",
  description: "Sign in to your HelpDesk Lite account.",
};

// This page is for users to log in to their HelpDesk Lite account. It uses the AuthLayout component to provide a consistent layout for authentication pages, and the LoginForm component to handle user input for email and password. The page is wrapped in a GuestOnly component to ensure that only unauthenticated users can access it.
export default function LoginPage() {
  return (
    <GuestOnly>
      <AuthLayout
        eyebrow="Welcome back"
        title="Sign in to your account"
        description="Enter your work email and password to continue."
        variant="login"
      >
        <LoginForm />
      </AuthLayout>
    </GuestOnly>
  );
}
