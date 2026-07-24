"use client";

import { useEffect, useMemo, useState } from "react";
import { useTaskStore } from "@/lib/store/tasks";
import {
  STATUS_LABEL,
  type Priority,
  type TaskStatus,
  type TaskWithTags,
} from "@/lib/types";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonList } from "@/components/ui/skeleton";
import { TaskRow } from "./task-row";
import { TaskEditor } from "./task-editor";
import { cn } from "@/lib/utils";
import { CheckSquare, Plus, Search, Inbox } from "lucide-react";

const PRIORITY_WEIGHT: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

type StatusFilter = "all" | TaskStatus;
const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "todo", label: STATUS_LABEL.todo },
  { key: "in-progress", label: STATUS_LABEL["in-progress"] },
  { key: "done", label: STATUS_LABEL.done },
];

type EditorState = { task: TaskWithTags | null } | null;

export function TasksView() {
  const tasks = useTaskStore((s) => s.tasks);
  const loaded = useTaskStore((s) => s.loaded);
  const loading = useTaskStore((s) => s.loading);
  const load = useTaskStore((s) => s.load);
  const add = useTaskStore((s) => s.add);

  const [quick, setQuick] = useState("");
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<EditorState>(null);

  useEffect(() => {
    void load();
  }, [load]);

  const tops = useMemo(
    () => tasks.filter((t) => !t.parent_task_id),
    [tasks]
  );
  const subsByParent = useMemo(() => {
    const map: Record<string, TaskWithTags[]> = {};
    for (const t of tasks) {
      if (t.parent_task_id) (map[t.parent_task_id] ??= []).push(t);
    }
    return map;
  }, [tasks]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tops
      .filter((t) => filter === "all" || t.status === filter)
      .filter((t) => !q || t.title.toLowerCase().includes(q))
      .sort((a, b) => {
        const ad = a.status === "done" ? 1 : 0;
        const bd = b.status === "done" ? 1 : 0;
        if (ad !== bd) return ad - bd;
        const at = a.due_date ? new Date(a.due_date).getTime() : Infinity;
        const bt = b.due_date ? new Date(b.due_date).getTime() : Infinity;
        if (at !== bt) return at - bt;
        if (PRIORITY_WEIGHT[a.priority] !== PRIORITY_WEIGHT[b.priority])
          return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        return a.created_at.localeCompare(b.created_at);
      });
  }, [tops, filter, search]);

  async function quickAdd() {
    const t = quick.trim();
    if (!t) return;
    setAdding(true);
    setQuick("");
    await add({ title: t });
    setAdding(false);
  }

  const openCount = tops.filter((t) => t.status !== "done").length;

  return (
    <div>
      <PageHeader
        title="Tasks"
        description={
          loaded
            ? `${openCount} open · ${tops.length} total`
            : "Everything on your plate, in one list."
        }
        action={
          <Button onClick={() => setEditor({ task: null })}>
            <Plus size={16} /> New task
          </Button>
        }
      />

      {/* Quick add */}
      <div className="mb-4 flex items-center gap-2 rounded-lg border border-sage bg-surface p-2">
        <Plus size={18} className="ml-1 text-muted" />
        <input
          value={quick}
          onChange={(e) => setQuick(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void quickAdd();
          }}
          placeholder="Add a task and press Enter…"
          className="h-8 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
        {quick.trim() && (
          <Button size="sm" onClick={quickAdd} loading={adding}>
            Add
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                filter === f.key
                  ? "bg-evergreen text-white"
                  : "border border-sage text-muted hover:bg-sage/50 hover:text-ink"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="h-9 pl-9"
          />
        </div>
      </div>

      {/* List */}
      {loading && !loaded ? (
        <SkeletonList rows={5} />
      ) : tops.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description="Capture the first thing on your mind — you can add details, tags and subtasks after."
          action={
            <Button onClick={() => setEditor({ task: null })}>
              <Plus size={16} /> Add your first task
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Nothing matches"
          description="No tasks fit this filter or search. Try clearing it."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {visible.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              subtasks={subsByParent[t.id] ?? []}
              onEdit={(task) => setEditor({ task })}
            />
          ))}
        </div>
      )}

      {editor && (
        <TaskEditor
          key={editor.task?.id ?? "new"}
          task={editor.task}
          subtasks={editor.task ? subsByParent[editor.task.id] ?? [] : []}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
