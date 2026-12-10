"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loginSchema, type LoginInput } from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthSubmitButton } from "@/features/auth/components/AuthSubmitButton";
import { FormField, PasswordField } from "@/features/auth/components/AuthFields";
import { APP_ROUTES, ROLE_DASHBOARD_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";

const emptyValues: LoginInput = { email: "", password: "" };

export function LoginForm() {
  const router = useRouter();
  const requestPending = useRef(false);
  const [values, setValues] = useState<LoginInput>(emptyValues);
  const [errors, setErrors] = useState<Partial<Record<keyof LoginInput, string>>>({});
  const [apiError, setApiError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (key: keyof LoginInput, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setApiError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (requestPending.current) return;
    setApiError("");
    const result = loginSchema.safeParse(values);
    if (!result.success) {
      const nextErrors: Partial<Record<keyof LoginInput, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof LoginInput;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    requestPending.current = true;
    setPending(true);
    setErrors({});
    try {
      const { user } = await authService.login(result.data);
      router.replace(ROLE_DASHBOARD_ROUTES[user.role]);
    } catch (error) {
      setApiError(getApiErrorMessage(error, "We couldn’t sign you in. Please try again."));
    } finally {
      requestPending.current = false;
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {apiError && <AuthAlert>{apiError}</AuthAlert>}
      <FormField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} error={errors.email} onChange={(value) => update("email", value)} />
      <PasswordField id="password" label="Password" autoComplete="current-password" value={values.password} error={errors.password} onChange={(value) => update("password", value)} />
      <div className="pt-1"><AuthSubmitButton pending={pending} pendingText="Signing in…">Sign in</AuthSubmitButton></div>
      <p className="text-center text-sm text-[#65758b]">New to HelpDesk Lite?{" "}<Link href={APP_ROUTES.signup} className="font-semibold text-[#0f766e] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#0f766e]">Create an account</Link></p>
    </form>
  );
}
