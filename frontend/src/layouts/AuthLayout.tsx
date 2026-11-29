import type { ReactNode } from "react";
import { Compass } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-900 text-white">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-slate-900">SkillGuide AI</span>
            <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-700">
              TaskFlow
            </span>
          </div>
        </div>

        <main className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </main>

        <p className="mt-6 text-center text-xs text-slate-500">
          Privacy notice: SkillGuide AI tracks feature interactions (never passwords or form text) to personalize your
          onboarding experience.
        </p>
      </div>
    </div>
  );
}
