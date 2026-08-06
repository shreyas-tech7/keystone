"use client";

import { useState } from "react";
import { Menu, X, Wifi, WifiOff } from "lucide-react";
import { Sidebar } from "./sidebar";
import { Logo } from "@/components/brand/logo";
import { ConfirmHost } from "@/components/ui/confirm-host";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { CommandPalette } from "@/components/command/command-palette";
import { RealtimeSync } from "@/components/realtime/realtime-sync";
import { useConnectionStore } from "@/lib/store/connection";

export function AppShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const connectionState = useConnectionStore((s) => s.state);

  const isOnline = connectionState === "connected";
  const isConnecting = connectionState === "connecting" || connectionState === "disconnected";
  const isError = connectionState === "error";

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-sage bg-surface lg:block">
        <Sidebar email={email} />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-sage bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo size={26} />
        {isError && (
          <WifiOff size={16} className="text-danger" aria-label="Connection error" />
        )}
        {isConnecting && (
          <Wifi size={16} className="animate-pulse text-muted" aria-label="Reconnecting" />
        )}
        {isOnline && (
          <Wifi size={16} className="text-evergreen" aria-label="Online" />
        )}
        <button
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="rounded-md p-2 text-muted transition-colors hover:bg-sage/50 hover:text-ink"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface shadow-raised">
            <div className="flex justify-end p-2">
              <button
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="rounded-md p-2 text-muted transition-colors hover:bg-sage/50 hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Sidebar email={email} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </main>

      <ConfirmHost />
      <CommandPalette />
      <RealtimeSync />
    </div>
  );
}
