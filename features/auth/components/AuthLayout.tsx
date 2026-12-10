import Link from "next/link";
import type { ReactNode } from "react";
import { Headphones, LifeBuoy, Laptop, ShieldCheck, TicketCheck } from "lucide-react";
import { APP_ROUTES } from "@/lib/constants/routes";

interface AuthLayoutProps {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  variant?: "default" | "login";
}

// This component provides a layout for authentication-related pages, such as login and registration. It includes a sidebar with branding and information about the application, and a main content area where the children components (e.g., forms) are rendered. The layout is responsive and adjusts for different screen sizes.
export function AuthLayout({
  children,
  eyebrow,
  title,
  description,
  variant = "default",
}: AuthLayoutProps) {
  const isLogin = variant === "login";
  return (
    <main className={`min-h-screen p-4 sm:p-6 lg:p-10 ${isLogin ? "bg-[#eaf2ff]" : "bg-[#f4f7fb]"}`}>
      <div className={`mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(25,45,73,0.16)] sm:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-5rem)] ${isLogin ? "lg:grid-cols-1" : "lg:grid-cols-[0.92fr_1.08fr]"}`}>
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className={`mx-auto w-full ${isLogin ? "max-w-lg" : "max-w-md"}`}>
            <p className={`${isLogin ? "hidden" : "text-xs font-bold uppercase tracking-[0.16em] text-[#0f766e]"}`}>
              {eyebrow}
            </p>
            <h4 className={`${isLogin ? "text-center text-2xl sm:text-5xl" : "mt-3 text-3xl"} font-semibold tracking-tight text-[#101827]`}>
              {title}
            </h4>
            <p className={`${isLogin ? "text-center text-lg" : "mt-2 text-sm"} leading-6 text-[#44516b]`}>
              {description}
            </p>
            <div className={`mt-8 ${isLogin ? "rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(25,45,73,0.14)] sm:p-10" : ""}`}>
              {children}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
