"use client";

import { useState } from "react";
import { useTaskStore } from "@/lib/store/tasks";
import type { TaskWithTags } from "@/lib/types";
import { PriorityDot, TagChip } from "./badges";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { confirmDialog } from "@/lib/store/confirm";
import {
  Check,
  ChevronRight,
  Pencil,
  Trash2,
  CalendarClock,
  ListTree,
} from "lucide-react";

function CircleCheck({
  done,
  onClick,
  small,
  label,
}: {
  done: boolean;
  onClick: () => void;
  small?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={done}
      aria-label={label}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        small ? "h-4 w-4" : "h-5 w-5",
        done
          ? "border-evergreen bg-evergreen text-white"
          : "border-sage text-transparent hover:border-evergreen"
      )}
    >
      {done && <Check size={small ? 11 : 13} className="animate-streak-pop" />}
    </button>
  );
}

export function TaskRow({
  task,
  subtasks,
  onEdit,
}: {
  task: TaskWithTags;
  subtasks: TaskWithTags[];
  onEdit: (task: TaskWithTags) => void;
}) {
  const toggleDone = useTaskStore((s) => s.toggleDone);
  const remove = useTaskStore((s) => s.remove);
  const [expanded, setExpanded] = useState(false);

  const done = task.status === "done";
  const overdue = isOverdue(task.due_date, done);
  const due = formatDue(task.due_date);
  const doneSubs = subtasks.filter((s) => s.status === "done").length;

  async function onDelete() {
    const ok = await confirmDialog({
      title: `Delete “${task.title}”?`,
      description: subtasks.length
        ? "Its subtasks will be deleted too."
        : "This task will be removed.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (ok) await remove(task.id);
  }

  return (
    <div className="group rounded-lg border border-sage bg-surface transition-colors hover:border-evergreen/40">
      <div className="flex items-start gap-3 p-3">
        <div className="pt-0.5">
          <CircleCheck
            done={done}
            onClick={() => toggleDone(task.id)}
            label={done ? "Mark as not done" : "Mark as done"}
          />
        </div>

        <button
          onClick={() => onEdit(task)}
          className="min-w-0 flex-1 text-left"
        >
          <p
            className={cn(
              "text-sm font-medium text-ink",
              done && "text-muted line-through"
            )}
          >
            {task.title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <PriorityDot priority={task.priority} />
            </span>
            {due && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs",
                  overdue ? "font-medium text-danger" : "text-muted"
                )}
              >
                <CalendarClock size={12} />
                {due}
              </span>
            )}
            {subtasks.length > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <ListTree size={12} />
                {doneSubs}/{subtasks.length}
              </span>
            )}
            {task.tags.map((t) => (
              <TagChip key={t.id} tag={t} />
            ))}
          </div>
        </button>

        <div className="flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
          {subtasks.length > 0 && (
            <button
              onClick={() => setExpanded((e) => !e)}
              aria-label={expanded ? "Collapse subtasks" : "Expand subtasks"}
              className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-ink"
            >
              <ChevronRight
                size={16}
                className={cn("transition-transform", expanded && "rotate-90")}
              />
            </button>
          )}
          <button
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-ink"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            aria-label="Delete task"
            className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-danger"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {expanded && subtasks.length > 0 && (
        <div className="space-y-1 border-t border-sage px-3 py-2 pl-10">
          {subtasks.map((s) => (
            <div key={s.id} className="flex items-center gap-2.5">
              <CircleCheck
                small
                done={s.status === "done"}
                onClick={() => toggleDone(s.id)}
                label={s.status === "done" ? "Mark subtask undone" : "Mark subtask done"}
              />
              <span
                className={cn(
                  "text-sm",
                  s.status === "done" ? "text-muted line-through" : "text-ink"
                )}
              >
                {s.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
