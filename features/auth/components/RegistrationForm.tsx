"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Info, LockKeyhole, Mail, UserRound } from "lucide-react";
import {
  registrationSchema,
  type RegistrationInput,
} from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthSubmitButton } from "@/features/auth/components/AuthSubmitButton";
import {
  FormField,
  PasswordField,
} from "@/features/auth/components/AuthFields";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";

const emptyValues: RegistrationInput = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

// This component represents a registration form for users to create a new account. It manages the form state, including input values, validation errors, and API error messages. The form uses the registrationSchema for validation and handles form submission by calling the signup function from the authService. It also provides feedback to the user through error messages and a loading state during the account creation process. Upon successful account creation, it displays a confirmation message and a link to the login page.
export function RegistrationForm() {
  const requestPending = useRef(false);
  const [values, setValues] = useState<RegistrationInput>(emptyValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof RegistrationInput, string>>
  >({});
  const [apiError, setApiError] = useState("");
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState(false);

  const update = (key: keyof RegistrationInput, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({
      ...current,
      [key]: undefined,
      ...(key === "password" ? { confirmPassword: undefined } : {}),
    }));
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
      setApiError(
        getApiErrorMessage(
          error,
          "We couldn’t create your account. Please try again.",
          {
            conflictMessage:
              "An account with this email address already exists.",
          },
        ),
      );
    } finally {
      requestPending.current = false;
      setPending(false);
    }
  };

  if (created) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[#b9d6ff] bg-[#f2f7ff] p-5 sm:p-6"
      >
        <CheckCircle2 aria-hidden="true" className="text-[#145be6]" size={28} />
        <h3 className="mt-4 text-lg font-semibold text-[#102247]">
          Your account is ready
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#52627b]">
          Your Employee account has been created. Sign in to continue to
          HelpDesk Lite.
        </p>
        <Link
          href={APP_ROUTES.login}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#084bd8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#073fb7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#084bd8]"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {apiError && <AuthAlert>{apiError}</AuthAlert>}
      <FormField
        id="name"
        label="Full Name"
        autoComplete="name"
        placeholder="Enter your full name"
        value={values.name}
        error={errors.name}
        icon={<UserRound size={22} />}
        appearance="signup"
        onChange={(value) => update("name", value)}
      />
      <FormField
        id="email"
        label="Email Address"
        type="email"
        autoComplete="email"
        placeholder="Enter your email address"
        value={values.email}
        error={errors.email}
        icon={<Mail size={22} />}
        appearance="signup"
        onChange={(value) => update("email", value)}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Enter a password"
        value={values.password}
        error={errors.password}
        icon={<LockKeyhole size={22} />}
        appearance="signup"
        onChange={(value) => update("password", value)}
      />
      <PasswordField
        id="confirmPassword"
        label="Confirm Password"
        autoComplete="new-password"
        placeholder="Confirm your password"
        value={values.confirmPassword}
        error={errors.confirmPassword}
        icon={<LockKeyhole size={22} />}
        appearance="signup"
        onChange={(value) => update("confirmPassword", value)}
      />
      <div className="flex gap-3 rounded-xl bg-[#e5f1ff] px-4 py-3.5 text-sm leading-5 text-[#102247]">
        <Info
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#1260ed]"
          size={21}
        />
        <p>
          Your account will be created with <strong>Employee</strong> access. An
          admin can later assign you an Agent or Admin role.
        </p>
      </div>
      <div className="pt-1">
        <AuthSubmitButton
          tone="blue"
          pending={pending}
          pendingText="Creating account…"
        >
          Sign Up
        </AuthSubmitButton>
      </div>
      <p className="pt-1 text-center text-base text-[#101d38]">
        Already have an account?{" "}
        <Link
          href={APP_ROUTES.login}
          className="ml-1 font-semibold text-[#084bd8] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#084bd8]"
        >
          Log In
        </Link>
      </p>
    </form>
  );
}
