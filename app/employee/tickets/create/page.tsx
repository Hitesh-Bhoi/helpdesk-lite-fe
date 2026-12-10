"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AppLayout } from "@/features/layout/components/AppLayout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { ticketService } from "@/features/tickets/services/ticket.service";
import {
  createTicketSchema,
  type CreateTicketFormInput,
  type CreateTicketFormOutput,
} from "@/features/tickets/schemas/ticket.schema";
import { TICKET_PRIORITIES } from "@/lib/constants/tickets";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getApiErrorMessage } from "@/lib/utils/api-error";
import { USER_ROLES } from "@/lib/constants/roles";

const priorities = [
  { value: TICKET_PRIORITIES.LOW, label: "Low" },
  { value: TICKET_PRIORITIES.MEDIUM, label: "Medium" },
  { value: TICKET_PRIORITIES.HIGH, label: "High" },
] as const;

// This page is for the employee to create a new ticket. It uses a form with fields for the ticket title, description, and priority. The form is validated using the createTicketSchema and the react-hook-form library. Upon successful submission, the ticket is created via the ticketService, and the user is redirected to their tickets page. The page is wrapped in a ProtectedRoute component to ensure that only users with the EMPLOYEE role can access it.
export default function CreateTicketPage() {
  return (
    <ProtectedRoute roles={[USER_ROLES.EMPLOYEE]}>
      <AppLayout>
        <CreateTicketForm />
      </AppLayout>
    </ProtectedRoute>
  );
}

function CreateTicketForm() {
  const router = useRouter();
  const submitting = useRef(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketFormInput, unknown, CreateTicketFormOutput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: TICKET_PRIORITIES.MEDIUM,
    },
  });

  const submit = handleSubmit(async (values) => {
    if (submitting.current) return;
    submitting.current = true;
    setApiError("");
    try {
      await ticketService.create(values);
      reset({ title: "", description: "", priority: TICKET_PRIORITIES.MEDIUM });
      setSuccess(true);
      window.setTimeout(() => router.push("/employee/tickets"), 900);
    } catch (error) {
      setApiError(
        getApiErrorMessage(
          error,
          "Your ticket could not be submitted. Please try again.",
        ),
      );
    } finally {
      submitting.current = false;
    }
  });

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href={APP_ROUTES.employeeDashboard}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#65758b] hover:text-[#0f766e] focus-visible:outline-2 focus-visible:outline-[#0f766e]"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to dashboard
      </Link>
      <header>
        <p className="text-sm font-medium text-[#0f766e]">Employee workspace</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#16263b]">
          Create a ticket
        </h1>
        <p className="mt-2 text-sm text-[#65758b]">
          Tell us what you need help with and we’ll route it to the support
          team.
        </p>
      </header>
      {apiError && <AuthAlert>{apiError}</AuthAlert>}
      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-[#b9e4dc] bg-[#f1fbf8] p-4 text-sm text-[#176a55]"
        >
          <CheckCircle2 aria-hidden="true" size={19} />
          <span>Ticket created. Taking you to My Tickets…</span>
        </div>
      )}
      <form
        onSubmit={submit}
        noValidate
        className="space-y-6 rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-8"
      >
        <div>
          <label
            htmlFor="title"
            className="text-sm font-semibold text-[#26384e]"
          >
            Subject
          </label>
          <input
            id="title"
            maxLength={160}
            placeholder="Briefly describe the issue"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : "title-hint"}
            {...register("title")}
            className={`mt-2 block w-full rounded-xl border px-4 py-3 text-sm text-[#16263b] outline-none placeholder:text-[#65758b] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 ${errors.title ? "border-[#c2413b]" : "border-[#dce4ee]"}`}
          />
          {errors.title ? (
            <p id="title-error" className="mt-1.5 text-xs text-[#b42318]">
              {errors.title.message}
            </p>
          ) : (
            <p id="title-hint" className="mt-1.5 text-xs text-[#65758b]">
              Use 3–160 characters.
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="description"
            className="text-sm font-semibold text-[#26384e]"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={7}
            maxLength={5000}
            placeholder="Include any details that will help us understand the request"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : "description-hint"
            }
            {...register("description")}
            className={`mt-2 block w-full resize-y rounded-xl border px-4 py-3 text-sm text-[#16263b] outline-none placeholder:text-[#65758b] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 ${errors.description ? "border-[#c2413b]" : "border-[#dce4ee]"}`}
          />
          {errors.description ? (
            <p id="description-error" className="mt-1.5 text-xs text-[#b42318]">
              {errors.description.message}
            </p>
          ) : (
            <p id="description-hint" className="mt-1.5 text-xs text-[#65758b]">
              Maximum 5,000 characters.
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="priority"
            className="text-sm font-semibold text-[#26384e]"
          >
            Priority
          </label>
          <select
            id="priority"
            {...register("priority")}
            aria-invalid={Boolean(errors.priority)}
            className="mt-2 block w-full rounded-xl border border-[#dce4ee] bg-white px-4 py-3 text-sm text-[#16263b] outline-none focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10"
          >
            {priorities.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.priority && (
            <p className="mt-1.5 text-xs text-[#b42318]">
              {errors.priority.message}
            </p>
          )}
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-[#edf1f5] pt-5 sm:flex-row sm:justify-end">
          <Link
            href={APP_ROUTES.employeeDashboard}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dce4ee] px-5 text-sm font-semibold text-[#52647a] hover:bg-[#f4f7fb]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || success}
            aria-busy={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0f766e] px-6 text-sm font-semibold text-white hover:bg-[#0b625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Submitting…" : "Submit ticket"}
          </button>
        </div>
      </form>
    </main>
  );
}
