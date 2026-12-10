import type { Metadata } from "next";
import { SignupLayout } from "@/features/auth/components/SignupLayout";
import { RegistrationForm } from "@/features/auth/components/RegistrationForm";
import { GuestOnly } from "@/features/auth/components/ProtectedRoute";

export const metadata: Metadata = {
  title: "Create account | HelpDesk Lite",
  description: "Create an Employee account for HelpDesk Lite.",
};

// This page is for users to sign up for a new HelpDesk Lite account. It uses the SignupLayout component to provide a consistent layout for the signup process, and the RegistrationForm component to handle user input for registration details. The page is wrapped in a GuestOnly component to ensure that only unauthenticated users can access it.
export default function SignupPage() {
  return (
    <GuestOnly>
      <SignupLayout>
        <RegistrationForm />
      </SignupLayout>
    </GuestOnly>
  );
}
