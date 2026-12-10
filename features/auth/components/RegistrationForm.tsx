"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { registrationSchema, type RegistrationInput } from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthSubmitButton } from "@/features/auth/components/AuthSubmitButton";
import { FormField, PasswordField } from "@/features/auth/components/AuthFields";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";

const emptyValues: RegistrationInput = { name: "", email: "", password: "", confirmPassword: "" };

export function RegistrationForm() {
  const requestPending = useRef(false);
  const [values, setValues] = useState<RegistrationInput>(emptyValues);
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationInput, string>>>({});
  const [apiError, setApiError] = useState("");
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState(false);

  const update = (key: keyof RegistrationInput, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, ...(key === "password" ? { confirmPassword: undefined } : {}) }));
    setApiError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (requestPending.current || created) return;
    setApiError("");
    const parsed = registrationSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof RegistrationInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof RegistrationInput;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    requestPending.current = true;
    setPending(true);
    setErrors({});
    try {
      const { name, email, password } = parsed.data;
      await authService.signup({ name, email, password });
      setCreated(true);
    } catch (error) {
      setApiError(getApiErrorMessage(error, "We couldn’t create your account. Please try again.", { conflictMessage: "An account with this email address already exists." }));
    } finally {
      requestPending.current = false;
      setPending(false);
    }
  };

  if (created) {
    return (
      <div role="status" className="rounded-2xl border border-[#b9e4dc] bg-[#f1fbf8] p-5 sm:p-6">
        <CheckCircle2 aria-hidden="true" className="text-[#0f766e]" size={28} />
        <h3 className="mt-4 text-lg font-semibold text-[#17394a]">Your account is ready</h3>
        <p className="mt-2 text-sm leading-6 text-[#506779]">Your Employee account has been created. Sign in to continue to HelpDesk Lite.</p>
        <Link href={APP_ROUTES.login} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]">Go to sign in</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {apiError && <AuthAlert>{apiError}</AuthAlert>}
      <FormField id="name" label="Full name" autoComplete="name" placeholder="Your name" value={values.name} error={errors.name} onChange={(value) => update("name", value)} />
      <FormField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} error={errors.email} onChange={(value) => update("email", value)} />
      <PasswordField id="password" label="Password" autoComplete="new-password" placeholder="At least 8 characters" value={values.password} error={errors.password} onChange={(value) => update("password", value)} />
      <PasswordField id="confirmPassword" label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password" value={values.confirmPassword} error={errors.confirmPassword} onChange={(value) => update("confirmPassword", value)} />
      <p className="rounded-lg bg-[#f4f7fb] px-3.5 py-3 text-xs leading-5 text-[#65758b]">New public accounts are created with the Employee role. Privileged roles are assigned by an administrator.</p>
      <div className="pt-1"><AuthSubmitButton pending={pending} pendingText="Creating account…">Create account</AuthSubmitButton></div>
      <p className="text-center text-sm text-[#65758b]">Already have an account?{" "}<Link href={APP_ROUTES.login} className="font-semibold text-[#0f766e] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#0f766e]">Sign in</Link></p>
    </form>
  );
}
