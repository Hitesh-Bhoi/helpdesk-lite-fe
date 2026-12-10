import type { Metadata } from "next";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { GuestOnly } from "@/features/auth/components/ProtectedRoute";

export const metadata: Metadata = { title: "Sign in | HelpDesk Lite", description: "Sign in to your HelpDesk Lite account." };

export default function LoginPage() {
  return <GuestOnly><AuthLayout eyebrow="Welcome back" title="Sign in to your account" description="Enter your work email and password to continue."><LoginForm /></AuthLayout></GuestOnly>;
}
