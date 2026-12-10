import type { Metadata } from "next";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = { title: "Sign in | HelpDesk Lite", description: "Sign in to your HelpDesk Lite account." };

export default function LoginPage() {
  return <AuthLayout eyebrow="Welcome back" title="Sign in to your account" description="Enter your work email and password to continue."><LoginForm /></AuthLayout>;
}
