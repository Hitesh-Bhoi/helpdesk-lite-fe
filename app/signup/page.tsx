import type { Metadata } from "next";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { RegistrationForm } from "@/features/auth/components/RegistrationForm";

export const metadata: Metadata = { title: "Create account | HelpDesk Lite", description: "Create an Employee account for HelpDesk Lite." };

export default function SignupPage() {
  return <AuthLayout eyebrow="Get started" title="Create your account" description="Set up your account to submit and follow support requests."><RegistrationForm /></AuthLayout>;
}
