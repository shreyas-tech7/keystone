"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { initials } from "@/lib/utils";
import { LogOut } from "lucide-react";

export function UserMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function signOut() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-sage/50"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-evergreen/15 text-xs font-semibold text-evergreen">
          {initials(email)}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm text-ink">{email}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-20 mb-1 w-full min-w-[12rem] animate-fade-in overflow-hidden rounded-md border border-sage bg-surface p-1 shadow-raised"
        >
          <button
            role="menuitem"
            onClick={signOut}
            disabled={loading}
            className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-sm text-ink transition-colors hover:bg-sage/50 disabled:opacity-50"
          >
            <LogOut size={16} className="text-muted" />
            {loading ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
