import Link from "next/link";
import type { ReactNode } from "react";
import { LifeBuoy, ShieldCheck, TicketCheck } from "lucide-react";
import { APP_ROUTES } from "@/lib/constants/routes";

interface AuthLayoutProps {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

// This component provides a layout for authentication-related pages, such as login and registration. It includes a sidebar with branding and information about the application, and a main content area where the children components (e.g., forms) are rendered. The layout is responsive and adjusts for different screen sizes.
export function AuthLayout({
  children,
  eyebrow,
  title,
  description,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#f4f7fb] p-4 sm:p-6 lg:p-10">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(25,45,73,0.12)] sm:min-h-[calc(100vh-3rem)] lg:grid-cols-[0.92fr_1.08fr] lg:min-h-[calc(100vh-5rem)]">
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#132b45] px-7 py-8 text-white sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <div className="relative z-10">
            <Link
              href={APP_ROUTES.home}
              className="inline-flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#0f766e] text-white">
                <LifeBuoy aria-hidden="true" size={23} strokeWidth={2.2} />
              </span>
              <span className="text-lg font-bold tracking-tight">
                HelpDesk <span className="text-[#8fd3c9]">Lite</span>
              </span>
            </Link>
            <div className="mt-10 max-w-lg lg:mt-24">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#8fd3c9]">
                Support, made simpler
              </p>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                A better way to get help and keep work moving.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-[#c1cfdd] sm:text-base">
                Bring every request into one clear place. Follow progress, share
                updates, and get back to what matters.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-1">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <TicketCheck
                  aria-hidden="true"
                  className="shrink-0 text-[#8fd3c9]"
                  size={19}
                />
                <span className="text-sm text-[#e4ebf2]">
                  Clear ticket updates from start to finish
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <ShieldCheck
                  aria-hidden="true"
                  className="shrink-0 text-[#8fd3c9]"
                  size={19}
                />
                <span className="text-sm text-[#e4ebf2]">
                  The right support for every request
                </span>
              </div>
            </div>
          </div>
          <p className="relative z-10 mt-8 text-xs text-[#9eb0c2]">
            A calm, organized space for your team’s support needs.
          </p>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -right-24 size-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 size-56 rounded-full border border-white/10"
          />
        </section>
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0f766e]">
              {eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#16263b]">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#65758b]">
              {description}
            </p>
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
