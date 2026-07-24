import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { FocusSession } from "@/lib/types";
import { toast } from "@/lib/store/toast";
import { subDays } from "date-fns";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

interface LogInput {
  task_id: string | null;
  duration_minutes: number;
  started_at: string;
  ended_at: string;
}

interface FocusStore {
  sessions: FocusSession[];
  loaded: boolean;
  loading: boolean;
  load: (force?: boolean) => Promise<void>;
  log: (input: LogInput) => Promise<void>;
  /** Realtime upsert for the `focus_sessions` table. */
  applyRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: FocusSession | null;
    old: { id: string } | null;
  }) => void;
}

export const useFocusStore = create<FocusStore>((set, get) => ({
  sessions: [],
  loaded: false,
  loading: false,

  load: async (force) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true });
    const since = subDays(new Date(), 90).toISOString();
    const { data, error } = await db()
      .from("focus_sessions")
      .select("*")
      .gte("started_at", since)
      .order("started_at", { ascending: false });
    if (error) {
      set({ loading: false });
      toast.error("Couldn't load focus sessions", error.message);
      return;
    }
    set({ sessions: data ?? [], loaded: true, loading: false });
  },

  log: async (input) => {
    const { data, error } = await db()
      .from("focus_sessions")
      .insert(input)
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Couldn't save focus session", error?.message);
      return;
    }
    set((s) => ({ sessions: [data, ...s.sessions] }));
  },

  applyRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { sessions: s.sessions.filter((x) => x.id !== old.id) };
      }
      if (!newRow) return s;
      const rest = s.sessions.filter((x) => x.id !== newRow.id);
      return {
        sessions: [newRow, ...rest].sort((a, b) =>
          b.started_at.localeCompare(a.started_at)
        ),
      };
    });
  },
}));
