"use client";

import { useToastStore } from "@/lib/store/toast";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

const icons = {
  success: CheckCircle2,
  error: AlertTriangle,
  default: Info,
} as const;

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => {
        const Icon = icons[t.variant];
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-lg border bg-surface p-3 shadow-raised",
              t.variant === "success" && "border-evergreen/30",
              t.variant === "error" && "border-danger/40"
            )}
          >
            <Icon
              size={18}
              className={cn(
                "mt-0.5 shrink-0",
                t.variant === "success" && "text-evergreen",
                t.variant === "error" && "text-danger",
                t.variant === "default" && "text-muted"
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-sm text-muted">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="shrink-0 rounded p-0.5 text-muted hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
