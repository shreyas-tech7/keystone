import { format, formatDistanceToNowStrict, isPast, isToday } from "date-fns";

/** Join truthy class strings. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Local calendar day as YYYY-MM-DD (used for habit_logs.completed_on). */
export function todayKey(d: Date = new Date()) {
  return format(d, "yyyy-MM-dd");
}

/** Friendly due-date label, e.g. "Today", "Fri", "Mar 3". */
export function formatDue(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isToday(d)) return "Today";
  const now = new Date();
  const days = Math.round((d.getTime() - now.getTime()) / 86_400_000);
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 1 && days < 7) return format(d, "EEE");
  return format(d, "MMM d");
}

export function isOverdue(iso: string | null, done: boolean): boolean {
  if (!iso || done) return false;
  const d = new Date(iso);
  return isPast(d) && !isToday(d);
}

export function relativeTime(iso: string): string {
  return `${formatDistanceToNowStrict(new Date(iso))} ago`;
}

/** Small non-crypto id for optimistic client rows. */
export function tempId() {
  return `tmp_${Math.random().toString(36).slice(2, 10)}`;
}

export function initials(email?: string | null) {
  if (!email) return "?";
  return email.slice(0, 2).toUpperCase();
}
