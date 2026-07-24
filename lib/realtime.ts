import { createClient } from "@/lib/supabase/client";
import { useTaskStore } from "@/lib/store/tasks";
import { useNotesStore } from "@/lib/store/notes";
import { useHabitsStore } from "@/lib/store/habits";
import { useFocusStore } from "@/lib/store/focus";
import { useGoalsStore } from "@/lib/store/goals";
import { useTagStore } from "@/lib/store/tags";
import type {
  FocusSession,
  Goal,
  Habit,
  HabitLog,
  Note,
  Tag,
  Task,
} from "@/lib/types";

/**
 * One Supabase Realtime channel per client session, multiplexed across all
 * user-scoped tables. Row Level Security scopes events to the signed-in
 * user automatically, so we don't filter by user_id in the client.
 *
 * `task_tags` is a join table — its events don't include nested tag rows,
 * so on a join change we ask the tasks store to refetch (cheap at typical
 * personal-productivity scale).
 */
type PostgresPayload = {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new: unknown;
  old: { id: string } | null;
};

export function startRealtime(): () => void {
  const supabase = createClient();
  const channel = supabase.channel("keystone-realtime");

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "tasks" },
    (payload) =>
      useTaskStore.getState().applyRealtime(payload as unknown as PostgresPayload as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: Task | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "task_tags" },
    () => {
      // Join-row change — refetch tasks to pick up the new tags.
      void useTaskStore.getState().load(true);
    }
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "tags" },
    (payload) =>
      useTagStore.getState().applyRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: Tag | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "notes" },
    (payload) =>
      useNotesStore.getState().applyRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: Note | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "habits" },
    (payload) =>
      useHabitsStore.getState().applyHabitRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: Habit | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "habit_logs" },
    (payload) =>
      useHabitsStore.getState().applyHabitLogRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: HabitLog | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "focus_sessions" },
    (payload) =>
      useFocusStore.getState().applyRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: FocusSession | null;
        old: { id: string } | null;
      })
  );

  channel.on(
    "postgres_changes",
    { event: "*", schema: "public", table: "goals" },
    (payload) =>
      useGoalsStore.getState().applyRealtime(payload as unknown as {
        eventType: "INSERT" | "UPDATE" | "DELETE";
        new: Goal | null;
        old: { id: string } | null;
      })
  );

  channel.subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
