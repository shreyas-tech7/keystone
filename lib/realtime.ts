import { getDb } from "@/lib/supabase/get-db";
import { useTaskStore } from "@/lib/store/tasks";
import { useNotesStore } from "@/lib/store/notes";
import { useHabitsStore } from "@/lib/store/habits";
import { useFocusStore } from "@/lib/store/focus";
import { useGoalsStore } from "@/lib/store/goals";
import { useTagStore } from "@/lib/store/tags";
import { useConnectionStore, type ConnectionState } from "@/lib/store/connection";
import type {
  FocusSession,
  Goal,
  Habit,
  HabitLog,
  Note,
  Tag,
  Task,
} from "@/lib/types";

type PostgresPayload = {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new: unknown;
  old: { id: string } | null;
};

const MAX_RECONNECT_DELAY = 30_000;
const BASE_DELAY = 1_000;

function backoffDelay(attempt: number): number {
  return Math.min(BASE_DELAY * 2 ** attempt, MAX_RECONNECT_DELAY);
}

/**
 * One Supabase Realtime channel per client session, multiplexed across all
 * user-scoped tables. Row Level Security scopes events to the signed-in
 * user automatically, so we don't filter by user_id in the client.
 *
 * Implements exponential backoff on reconnect and emits connection state
 * to the useConnectionStore so the UI can show "Reconnecting…" status.
 *
 * `task_tags` is a join table — its events don't include nested tag rows,
 * so on a join change we ask the tasks store to refetch (cheap at typical
 * personal-productivity scale).
 */
export function startRealtime(): () => void {
  const connectionStore = useConnectionStore.getState();
  let attempt = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let channel: ReturnType<ReturnType<typeof getDb>["channel"]> | null = null;

  const cleanup = () => {
    if (timer) clearTimeout(timer);
    if (channel) void getDb().removeChannel(channel);
    channel = null;
  };

  const subscribe = () => {
    attempt++;
    connectionStore.setState("connecting");

    channel = getDb().channel("keystone-realtime");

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

    channel.subscribe((status) => {
      const stateMap: Record<string, ConnectionState> = {
        OPEN: "connecting",
        SUBSCRIBED: "connected",
        ENTERING: "connecting",
        JOINING: "connecting",
        CLOSED: "disconnected",
        FAILED: "error",
        UNSUBSCRIBED: "disconnected",
        TIMED_OUT: "error",
        CHANNEL_ERROR: "error",
      };
      const newState = stateMap[status] ?? "connecting";
      connectionStore.setState(newState);

      if (status === "SUBSCRIBED") {
        attempt = 0;
      } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        attempt = Math.min(attempt, 8);
        timer = setTimeout(() => {
          cleanup();
          subscribe();
        }, backoffDelay(attempt));
      }
    });
  };

  subscribe();

  return cleanup;
}

export { ConnectionState };
