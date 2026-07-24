import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Goal } from "@/lib/types";
import { toast } from "@/lib/store/toast";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

export interface GoalInput {
  title: string;
  target_value: number | null;
  current_value: number;
  unit: string | null;
  due_date: string | null;
}

interface GoalsStore {
  goals: Goal[];
  loaded: boolean;
  loading: boolean;
  load: (force?: boolean) => Promise<void>;
  add: (input: GoalInput) => Promise<Goal | null>;
  update: (id: string, patch: Partial<Goal>) => Promise<void>;
  adjust: (id: string, delta: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Realtime upsert for the `goals` table. */
  applyRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: Goal | null;
    old: { id: string } | null;
  }) => void;
}

export const useGoalsStore = create<GoalsStore>((set, get) => ({
  goals: [],
  loaded: false,
  loading: false,

  load: async (force) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true });
    const { data, error } = await db()
      .from("goals")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      set({ loading: false });
      toast.error("Couldn't load goals", error.message);
      return;
    }
    set({ goals: data ?? [], loaded: true, loading: false });
  },

  add: async (input) => {
    const { data, error } = await db()
      .from("goals")
      .insert(input)
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Couldn't add goal", error?.message);
      return null;
    }
    set((s) => ({ goals: [...s.goals, data] }));
    return data;
  },

  update: async (id, patch) => {
    const prev = get().goals;
    set({ goals: prev.map((g) => (g.id === id ? { ...g, ...patch } : g)) });
    const { error } = await db().from("goals").update(patch).eq("id", id);
    if (error) {
      set({ goals: prev });
      toast.error("Couldn't save goal", error.message);
    }
  },

  adjust: async (id, delta) => {
    const g = get().goals.find((x) => x.id === id);
    if (!g) return;
    const next = Math.max(0, Number(g.current_value) + delta);
    await get().update(id, { current_value: next });
  },

  remove: async (id) => {
    const prev = get().goals;
    set({ goals: prev.filter((g) => g.id !== id) });
    const { error } = await db().from("goals").delete().eq("id", id);
    if (error) {
      set({ goals: prev });
      toast.error("Couldn't delete goal", error.message);
    }
  },

  applyRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { goals: s.goals.filter((g) => g.id !== old.id) };
      }
      if (!newRow) return s;
      const idx = s.goals.findIndex((g) => g.id === newRow.id);
      if (idx === -1) return { goals: [...s.goals, newRow] };
      const next = s.goals.slice();
      next[idx] = newRow;
      return { goals: next };
    });
  },
}));
