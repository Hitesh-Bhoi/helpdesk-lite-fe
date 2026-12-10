"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRightToLine, Mail, LockKeyhole } from "lucide-react";
import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/auth.schema";
import { useAuth } from "@/features/auth/AuthProvider";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthSubmitButton } from "@/features/auth/components/AuthSubmitButton";
import {
  FormField,
  PasswordField,
} from "@/features/auth/components/AuthFields";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";

const emptyValues: LoginInput = { email: "", password: "" };

// This component represents a login form for users to sign in to the application. It manages the form state, including input values, validation errors, and API error messages. The form uses the loginSchema for validation and handles form submission by calling the login function from the useAuth hook. It also provides feedback to the user through error messages and a loading state during the login process.
export function LoginForm() {
  const { login } = useAuth();
  const requestPending = useRef(false);
  const [values, setValues] = useState<LoginInput>(emptyValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginInput, string>>
  >({});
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
      await login(result.data);
    } catch (error) {
      setApiError(
        getApiErrorMessage(
          error,
          "We couldn’t sign you in. Please try again.",
          {
            unauthorizedMessage: "The email address or password is incorrect.",
          },
        ),
      );
    } finally {
      requestPending.current = false;
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {apiError && <AuthAlert>{apiError}</AuthAlert>}
      <FormField
        id="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="Enter your email"
        icon={<Mail size={22} strokeWidth={2.2} />}
        appearance="signup"
        value={values.email}
        error={errors.email}
        onChange={(value) => update("email", value)}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        value={values.password}
        icon={<LockKeyhole size={22} strokeWidth={2.2} />}
        appearance="signup"
        error={errors.password}
        onChange={(value) => update("password", value)}
      />
      <div className="pt-0">
        <Link href="#" className="mb-5 block text-right text-base font-semibold text-[#0649d9] hover:underline">Forgot password?</Link>
        <AuthSubmitButton pending={pending} pendingText="Signing in…" tone="blue">
          <ArrowRightToLine size={22} /> Login
        </AuthSubmitButton>
      </div>
      <div className="flex items-center gap-3 text-center text-[#101827] before:h-px before:flex-1 before:bg-[#d3dceb] after:h-px after:flex-1 after:bg-[#d3dceb]"><span className="rounded-full bg-[#eef3fb] px-3 py-1 text-sm font-semibold">or</span></div>
      <p className="text-center text-base text-[#101827]">
        Don’t have an account?{" "}
        <Link
          href={APP_ROUTES.signup}
          className="font-bold text-[#0649d9] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#0649d9]"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
