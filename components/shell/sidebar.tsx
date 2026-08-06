"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wifi, WifiOff } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import {
  PRIMARY_NAV,
  VIEWS_NAV,
  SECONDARY_NAV,
  type NavItem,
} from "./nav-items";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { cn } from "@/lib/utils";
import { useConnectionStore } from "@/lib/store/connection";

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active =
    pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-evergreen/10 text-evergreen"
          : "text-muted hover:bg-sage/50 hover:text-ink"
      )}
    >
      <Icon size={18} className="shrink-0" />
      {item.label}
    </Link>
  );
}

function ConnectionStatus() {
  const state = useConnectionStore((s) => s.state);
  const Icon = state === "error" ? WifiOff : Wifi;
  const color =
    state === "connected"
      ? "text-evergreen"
      : state === "error"
        ? "text-danger"
        : "text-muted animate-pulse";
  const label =
    state === "connected"
      ? "Online"
      : state === "error"
        ? "Connection error"
        : "Reconnecting…";

  return (
    <div className="flex items-center gap-2 pl-3 pr-3 pb-2">
      <Icon size={14} className={color} />
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

export function Sidebar({
  email,
  onNavigate,
}: {
  email: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col p-3">
      <div className="px-2 py-3">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto">
        <div className="space-y-1">
          {PRIMARY_NAV.map((i) => (
            <NavLink key={i.href} item={i} onNavigate={onNavigate} />
          ))}
        </div>
        <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-muted/70">
          Views
        </p>
        <div className="space-y-1">
          {VIEWS_NAV.map((i) => (
            <NavLink key={i.href} item={i} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="mt-5 space-y-1">
          {SECONDARY_NAV.map((i) => (
            <NavLink key={i.href} item={i} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      <div className="mt-2 space-y-1 border-t border-sage pt-3">
        <ConnectionStatus />
        <div className="flex items-center justify-between pl-3">
          <span className="text-xs text-muted">Theme</span>
          <ThemeToggle />
        </div>
        <UserMenu email={email} />
      </div>
    </div>
  );
}
