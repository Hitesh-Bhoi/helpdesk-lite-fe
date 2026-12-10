import Link from "next/link";
import {
  Check,
  Headphones,
  LifeBuoy,
  MessageSquareText,
  TicketCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import { APP_ROUTES } from "@/lib/constants/routes";

// This component provides a layout for the signup page, including branding, information about the application, and a main content area for the signup form. It features a visually appealing design with responsive elements and decorative graphics. The layout is divided into two sections: one for branding and information, and another for the signup form itself. The component uses various icons and styling to create an engaging user experience.
export function SignupLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen overflow-hidden bg-[#eaf4ff] lg:grid lg:grid-cols-[minmax(390px,0.88fr)_minmax(580px,1.12fr)]">
      <section className="relative isolate flex min-h-[260px] flex-col overflow-hidden bg-[#123f83] px-6 py-7 text-white sm:px-10 sm:py-9 lg:min-h-screen lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[18rem] top-[-14rem] z-0 hidden h-[72rem] w-[34rem] rounded-[50%] bg-[#eaf4ff] lg:block"
        />
        <Link
          href={APP_ROUTES.home}
          className="relative z-10 inline-flex w-fit items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <LifeBuoy
            aria-hidden="true"
            className="size-12 shrink-0"
            strokeWidth={2.1}
          />
          <span>
            <span className="block text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              HelpDesk <span className="text-[#a8d4ff]">Lite</span>
            </span>
            <span className="mt-0.5 block text-sm text-white/90 sm:text-base">
              Support Ticket Tracker
            </span>
          </span>
        </Link>

        <div className="relative z-10 mt-10 max-w-xl lg:mt-20">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Manage, Track, and Resolve Support Requests
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-white/90 sm:text-lg">
            A simple helpdesk solution to create tickets, track progress, and
            get issues resolved faster.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 mt-8 hidden h-64 max-w-lg items-end justify-center sm:flex lg:mt-auto lg:h-[330px] lg:pb-4"
        >
          <div className="relative flex h-48 w-[min(100%,390px)] items-center justify-center rounded-t-[2rem] border-[10px] border-[#5b9ce9] bg-[#dceeff] shadow-[0_22px_45px_rgba(3,21,56,0.35)] sm:h-56">
            <div className="absolute inset-x-4 top-4 flex gap-2">
              <i className="size-2.5 rounded-full bg-[#79b5f6]" />
              <i className="size-2.5 rounded-full bg-[#79b5f6]" />
              <i className="size-2.5 rounded-full bg-[#79b5f6]" />
            </div>
            <div className="grid w-3/4 gap-3 rounded-xl bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#2167dc] text-white">
                  <Check size={19} />
                </span>
                <span className="h-2.5 flex-1 rounded-full bg-[#b7d3f5]" />
              </div>
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#36b79d] text-white">
                  <Check size={19} />
                </span>
                <span className="h-2.5 flex-1 rounded-full bg-[#b7d3f5]" />
              </div>
              <div className="h-2.5 w-3/4 rounded-full bg-[#b7d3f5]" />
            </div>
            <span className="absolute -right-8 bottom-7 flex size-16 items-center justify-center rounded-full bg-[#2167dc] text-white shadow-lg">
              <Headphones size={36} />
            </span>
          </div>
          <div className="absolute bottom-0 h-4 w-[min(90%,450px)] -skew-x-12 rounded-b-xl bg-[#4c86d6] shadow-lg" />
          <span className="absolute -left-1 bottom-12 flex size-16 items-center justify-center rounded-2xl bg-[#69aafa] text-white shadow-lg">
            <MessageSquareText size={32} />
          </span>
          <TicketCheck className="absolute right-2 top-6 size-8 rotate-12 text-[#85bcff]" />
        </div>
        <p className="relative z-10 mt-6 hidden text-sm text-white/70 lg:block">
          Support that keeps your work moving.
        </p>
      </section>

      <section className="relative flex items-center justify-center bg-[#eaf4ff] px-4 py-7 sm:px-8 sm:py-10 lg:min-h-screen lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -right-48 size-[30rem] rounded-full bg-[#d6eaff]"
        />
        <div className="relative w-full max-w-[680px] rounded-[24px] border border-[#d5e2f2] bg-white/95 px-6 py-7 shadow-[0_18px_55px_rgba(22,61,113,0.14)] sm:px-10 sm:py-9 lg:px-12 lg:py-9">
          <header className="mb-6 text-center">
            <div className="inline-flex items-center justify-center gap-3 text-[#0e5be4]">
              <LifeBuoy aria-hidden="true" size={42} strokeWidth={2.1} />
              <span className="text-left text-2xl font-bold leading-tight tracking-tight text-[#102247] sm:text-3xl">
                HelpDesk <span className="text-[#145be6]">Lite</span>
                <span className="mt-0.5 block text-sm font-normal tracking-normal text-[#52627b] sm:text-base">
                  Support Ticket Tracker
                </span>
              </span>
            </div>
            <h2 className="mt-7 text-3xl font-bold tracking-tight text-[#102247] sm:text-[40px]">
              Create Your Account
            </h2>
            <p className="mt-1.5 text-sm text-[#52627b] sm:text-base">
              Join HelpDesk Lite to raise and manage support tickets.
            </p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
