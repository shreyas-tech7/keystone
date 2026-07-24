"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useTaskStore } from "@/lib/store/tasks";
import type { TaskWithTags } from "@/lib/types";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { TaskEditor } from "@/components/tasks/task-editor";
import { cn, todayKey } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_DOT: Record<string, string> = {
  todo: "bg-muted",
  "in-progress": "bg-amber",
  done: "bg-evergreen",
};

type EditorState =
  | { mode: "edit"; task: TaskWithTags }
  | { mode: "new"; due: string }
  | null;

export function CalendarView() {
  const tasks = useTaskStore((s) => s.tasks);
  const load = useTaskStore((s) => s.load);

  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [editor, setEditor] = useState<EditorState>(null);

  useEffect(() => {
    void load();
  }, [load]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const tasksByDay = useMemo(() => {
    const map: Record<string, TaskWithTags[]> = {};
    for (const t of tasks) {
      if (!t.parent_task_id && t.due_date) {
        const key = todayKey(new Date(t.due_date));
        (map[key] ??= []).push(t);
      }
    }
    return map;
  }, [tasks]);

  const subsByParent = useMemo(() => {
    const map: Record<string, TaskWithTags[]> = {};
    for (const t of tasks)
      if (t.parent_task_id) (map[t.parent_task_id] ??= []).push(t);
    return map;
  }, [tasks]);

  return (
    <div>
      <PageHeader
        title="Calendar"
        description="Your tasks laid out on their due dates."
        action={
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCursor(startOfMonth(new Date()))}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous month"
              onClick={() => setCursor((c) => addMonths(c, -1))}
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next month"
              onClick={() => setCursor((c) => addMonths(c, 1))}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        }
      />

      <h2 className="mb-3 font-display text-lg font-semibold text-ink">
        {format(cursor, "MMMM yyyy")}
      </h2>

      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 gap-px">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-muted"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-sage bg-sage">
            {days.map((day) => {
              const key = todayKey(day);
              const dayTasks = tasksByDay[key] ?? [];
              const inMonth = isSameMonth(day, cursor);
              const today = isToday(day);
              return (
                <div
                  key={key}
                  className={cn(
                    "min-h-[6.5rem] bg-surface p-1.5",
                    !inMonth && "bg-paper/60"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() =>
                        setEditor({ mode: "new", due: `${key}T09:00` })
                      }
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-xs transition-colors hover:bg-sage/60",
                        today
                          ? "bg-evergreen font-semibold text-white hover:bg-evergreen"
                          : inMonth
                            ? "text-ink"
                            : "text-muted"
                      )}
                      aria-label={`Add task on ${format(day, "PPP")}`}
                    >
                      {format(day, "d")}
                    </button>
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 3).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setEditor({ mode: "edit", task: t })}
                        className="flex w-full items-center gap-1 rounded bg-sage/40 px-1.5 py-0.5 text-left text-xs text-ink hover:bg-sage/70"
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 shrink-0 rounded-full",
                            STATUS_DOT[t.status]
                          )}
                        />
                        <span
                          className={cn(
                            "truncate",
                            t.status === "done" && "text-muted line-through"
                          )}
                        >
                          {t.title}
                        </span>
                      </button>
                    ))}
                    {dayTasks.length > 3 && (
                      <p className="px-1.5 text-[11px] text-muted">
                        +{dayTasks.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {editor && (
        <TaskEditor
          key={editor.mode === "edit" ? editor.task.id : `new-${editor.due}`}
          task={editor.mode === "edit" ? editor.task : null}
          subtasks={
            editor.mode === "edit" ? subsByParent[editor.task.id] ?? [] : []
          }
          defaultDue={editor.mode === "new" ? editor.due : null}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
