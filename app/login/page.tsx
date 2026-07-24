import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/brand/logo";
import { StreakMotif } from "@/components/brand/streak-motif";
import { CheckSquare, Flame, NotebookPen } from "lucide-react";

export const metadata: Metadata = { title: "Sign in" };

const points = [
  { icon: CheckSquare, text: "Tasks, subtasks and priorities that actually stay organized." },
  { icon: NotebookPen, text: "Markdown notes for everything that isn't a checkbox." },
  { icon: Flame, text: "Habit streaks that make showing up feel good." },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Brand side */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-evergreen p-12 text-white lg:flex">
        <Logo className="[&_span]:text-white" size={30} />
        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-4xl font-semibold leading-tight">
            The one place your day holds together.
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/15">
                  <Icon size={16} />
                </span>
                <span className="text-sm leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <StreakMotif className="relative z-10 opacity-90" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber/20 blur-3xl" />
      </aside>

      {/* Form side */}
      <section className="flex flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 lg:hidden">
          <Logo size={30} />
        </div>
        <Suspense>
          <AuthForm />
        </Suspense>
      </section>
    </main>
  );
}
