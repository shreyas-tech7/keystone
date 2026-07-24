import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Priority, Tag, Task, TaskStatus, TaskWithTags } from "@/lib/types";
import { toast } from "@/lib/store/toast";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

const SELECT = "*, task_tags(tags(*))";

type TaskRow = Task & { task_tags?: { tags: Tag | null }[] };

function normalize(row: TaskRow): TaskWithTags {
  const tags = (row.task_tags ?? [])
    .map((tt) => tt.tags)
    .filter((t): t is Tag => !!t);
  const { task_tags: _tt, ...task } = row;
  return { ...(task as Task), tags };
}

export interface NewTaskInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  status?: TaskStatus;
  due_date?: string | null;
  parent_task_id?: string | null;
  position?: number | null;
}

interface TaskStore {
  tasks: TaskWithTags[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  load: (force?: boolean) => Promise<void>;
  add: (input: NewTaskInput) => Promise<TaskWithTags | null>;
  update: (id: string, patch: Partial<Task>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setStatus: (id: string, status: TaskStatus) => Promise<void>;
  toggleDone: (id: string) => Promise<void>;
  attachTag: (taskId: string, tag: Tag) => Promise<void>;
  detachTag: (taskId: string, tagId: string) => Promise<void>;
  applyRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: Task | null;
    old: { id: string } | null;
  }) => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loaded: false,
  loading: false,
  error: null,

  load: async (force) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true, error: null });
    const { data, error } = await db()
      .from("tasks")
      .select(SELECT)
      .order("created_at", { ascending: true });
    if (error) {
      set({ loading: false, error: error.message });
      toast.error("Couldn't load tasks", error.message);
      return;
    }
    set({
      tasks: (data as TaskRow[]).map(normalize),
      loaded: true,
      loading: false,
    });
  },

  add: async (input) => {
    const { data, error } = await db()
      .from("tasks")
      .insert({
        title: input.title.trim(),
        description: input.description ?? null,
        priority: input.priority ?? "medium",
        status: input.status ?? "todo",
        due_date: input.due_date ?? null,
        parent_task_id: input.parent_task_id ?? null,
        position: input.position ?? null,
      })
      .select(SELECT)
      .single();
    if (error || !data) {
      toast.error("Couldn't add task", error?.message);
      return null;
    }
    const task = normalize(data as TaskRow);
    set((s) => ({ tasks: [...s.tasks, task] }));
    return task;
  },

  update: async (id, patch) => {
    const prev = get().tasks;
    set({
      tasks: prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    });
    const { error } = await db().from("tasks").update(patch).eq("id", id);
    if (error) {
      set({ tasks: prev });
      toast.error("Couldn't save changes", error.message);
    }
  },

  remove: async (id) => {
    const prev = get().tasks;
    // drop the task and any of its subtasks locally (DB cascades)
    set({
      tasks: prev.filter((t) => t.id !== id && t.parent_task_id !== id),
    });
    const { error } = await db().from("tasks").delete().eq("id", id);
    if (error) {
      set({ tasks: prev });
      toast.error("Couldn't delete task", error.message);
    }
  },

  setStatus: async (id, status) => {
    const completed_at = status === "done" ? new Date().toISOString() : null;
    await get().update(id, { status, completed_at });
  },

  toggleDone: async (id) => {
    const t = get().tasks.find((x) => x.id === id);
    if (!t) return;
    await get().setStatus(id, t.status === "done" ? "todo" : "done");
  },

  attachTag: async (taskId, tag) => {
    const prev = get().tasks;
    set({
      tasks: prev.map((t) =>
        t.id === taskId && !t.tags.some((x) => x.id === tag.id)
          ? { ...t, tags: [...t.tags, tag] }
          : t
      ),
    });
    const { error } = await db()
      .from("task_tags")
      .insert({ task_id: taskId, tag_id: tag.id });
    if (error) {
      set({ tasks: prev });
      toast.error("Couldn't add tag", error.message);
    }
  },

  detachTag: async (taskId, tagId) => {
    const prev = get().tasks;
    set({
      tasks: prev.map((t) =>
        t.id === taskId
          ? { ...t, tags: t.tags.filter((x) => x.id !== tagId) }
          : t
      ),
    });
    const { error } = await db()
      .from("task_tags")
      .delete()
      .eq("task_id", taskId)
      .eq("tag_id", tagId);
    if (error) {
      set({ tasks: prev });
      toast.error("Couldn't remove tag", error.message);
    }
  },

  applyRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { tasks: s.tasks.filter((t) => t.id !== old.id) };
      }
      if (!newRow) return s;
      const existing = s.tasks.find((t) => t.id === newRow.id);
      if (existing) {
        // keep tags we already have; realtime rows don't include the join
        return {
          tasks: s.tasks.map((t) =>
            t.id === newRow.id ? { ...t, ...newRow } : t
          ),
        };
      }
      return { tasks: [...s.tasks, { ...(newRow as Task), tags: [] }] };
    });
  },
}));

/** Selectors */
export const topLevel = (tasks: TaskWithTags[]) =>
  tasks.filter((t) => !t.parent_task_id);
export const subtasksOf = (tasks: TaskWithTags[], id: string) =>
  tasks.filter((t) => t.parent_task_id === id);
