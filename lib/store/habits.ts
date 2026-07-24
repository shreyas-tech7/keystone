import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Habit, HabitLog } from "@/lib/types";
import { toast } from "@/lib/store/toast";
import { todayKey } from "@/lib/utils";
import { subDays, format } from "date-fns";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

interface HabitsStore {
  habits: Habit[];
  logs: HabitLog[];
  loaded: boolean;
  loading: boolean;
  load: (force?: boolean) => Promise<void>;
  addHabit: (name: string, frequency?: string) => Promise<Habit | null>;
  renameHabit: (id: string, name: string) => Promise<void>;
  removeHabit: (id: string) => Promise<void>;
  toggle: (habitId: string, dateKey: string) => Promise<void>;
  /** Realtime upsert for habits table. */
  applyHabitRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: Habit | null;
    old: { id: string } | null;
  }) => void;
  /** Realtime upsert for habit_logs table. */
  applyHabitLogRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: HabitLog | null;
    old: { id: string } | null;
  }) => void;
}

export const useHabitsStore = create<HabitsStore>((set, get) => ({
  habits: [],
  logs: [],
  loaded: false,
  loading: false,

  load: async (force) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true });
    const since = format(subDays(new Date(), 371), "yyyy-MM-dd");
    const [habitsRes, logsRes] = await Promise.all([
      db().from("habits").select("*").order("created_at", { ascending: true }),
      db().from("habit_logs").select("*").gte("completed_on", since),
    ]);
    if (habitsRes.error || logsRes.error) {
      set({ loading: false });
      toast.error(
        "Couldn't load habits",
        habitsRes.error?.message ?? logsRes.error?.message
      );
      return;
    }
    set({
      habits: habitsRes.data ?? [],
      logs: logsRes.data ?? [],
      loaded: true,
      loading: false,
    });
  },

  addHabit: async (name, frequency = "daily") => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const { data, error } = await db()
      .from("habits")
      .insert({ name: trimmed, target_frequency: frequency })
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Couldn't add habit", error?.message);
      return null;
    }
    set((s) => ({ habits: [...s.habits, data] }));
    return data;
  },

  renameHabit: async (id, name) => {
    const prev = get().habits;
    set({ habits: prev.map((h) => (h.id === id ? { ...h, name } : h)) });
    const { error } = await db().from("habits").update({ name }).eq("id", id);
    if (error) {
      set({ habits: prev });
      toast.error("Couldn't rename habit", error.message);
    }
  },

  removeHabit: async (id) => {
    const prevH = get().habits;
    const prevL = get().logs;
    set({
      habits: prevH.filter((h) => h.id !== id),
      logs: prevL.filter((l) => l.habit_id !== id),
    });
    const { error } = await db().from("habits").delete().eq("id", id);
    if (error) {
      set({ habits: prevH, logs: prevL });
      toast.error("Couldn't delete habit", error.message);
    }
  },

  toggle: async (habitId, dateKey) => {
    const existing = get().logs.find(
      (l) => l.habit_id === habitId && l.completed_on === dateKey
    );
    if (existing) {
      const prev = get().logs;
      set({ logs: prev.filter((l) => l.id !== existing.id) });
      const { error } = await db()
        .from("habit_logs")
        .delete()
        .eq("id", existing.id);
      if (error) {
        set({ logs: prev });
        toast.error("Couldn't update habit", error.message);
      }
    } else {
      const { data, error } = await db()
        .from("habit_logs")
        .insert({ habit_id: habitId, completed_on: dateKey })
        .select("*")
        .single();
      if (error || !data) {
        toast.error("Couldn't update habit", error?.message);
        return;
      }
      set((s) => ({ logs: [...s.logs, data] }));
    }
  },

  applyHabitRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return {
          habits: s.habits.filter((h) => h.id !== old.id),
          logs: s.logs.filter((l) => l.habit_id !== old.id),
        };
      }
      if (!newRow) return s;
      const idx = s.habits.findIndex((h) => h.id === newRow.id);
      if (idx === -1) return { habits: [...s.habits, newRow] };
      const next = s.habits.slice();
      next[idx] = newRow;
      return { habits: next };
    });
  },

  applyHabitLogRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { logs: s.logs.filter((l) => l.id !== old.id) };
      }
      if (!newRow) return s;
      // habit_logs has a UNIQUE (habit_id, completed_on) constraint, so an
      // optimistic client-side toggle could already have a matching row.
      const dupByKey = s.logs.findIndex(
        (l) =>
          l.habit_id === newRow.habit_id &&
          l.completed_on === newRow.completed_on
      );
      if (dupByKey !== -1 && s.logs[dupByKey].id !== newRow.id) {
        // Replace the optimistic row with the authoritative server id.
        const next = s.logs.slice();
        next[dupByKey] = newRow;
        return { logs: next };
      }
      const idx = s.logs.findIndex((l) => l.id === newRow.id);
      if (idx === -1) return { logs: [...s.logs, newRow] };
      const next = s.logs.slice();
      next[idx] = newRow;
      return { logs: next };
    });
  },
}));

/** Set of completed date-keys for a habit. */
export function doneSetFor(logs: HabitLog[], habitId: string): Set<string> {
  const set = new Set<string>();
  for (const l of logs) if (l.habit_id === habitId) set.add(l.completed_on);
  return set;
}

/**
 * Current streak: consecutive completed days ending today. If today isn't
 * checked yet, the streak counts up to yesterday (so it doesn't read as broken
 * before the day is over).
 */
export function currentStreak(done: Set<string>): number {
  let streak = 0;
  let cursor = new Date();
  if (!done.has(todayKey(cursor))) cursor = subDays(cursor, 1);
  while (done.has(todayKey(cursor))) {
    streak++;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

/** Longest streak within the loaded window. */
export function bestStreak(done: Set<string>): number {
  if (done.size === 0) return 0;
  const keys = Array.from(done).sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < keys.length; i++) {
    const prev = new Date(keys[i - 1]);
    const cur = new Date(keys[i]);
    const diff = Math.round((cur.getTime() - prev.getTime()) / 86_400_000);
    run = diff === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}
