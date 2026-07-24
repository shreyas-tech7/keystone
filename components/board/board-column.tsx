"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { BoardCard } from "./board-card";
import type { TaskStatus, TaskWithTags } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACCENT: Record<TaskStatus, string> = {
  todo: "bg-muted",
  "in-progress": "bg-amber",
  done: "bg-evergreen",
};

export function BoardColumn({
  status,
  label,
  tasks,
}: {
  status: TaskStatus;
  label: string;
  tasks: TaskWithTags[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-sage/25 p-2 lg:w-auto lg:flex-1">
      <div className="flex items-center gap-2 px-2 py-1.5">
        <span className={cn("h-2 w-2 rounded-full", ACCENT[status])} />
        <h2 className="text-sm font-semibold text-ink">{label}</h2>
        <span className="ml-auto rounded-full bg-surface px-2 text-xs font-medium text-muted">
          {tasks.length}
        </span>
      </div>
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "flex min-h-[8rem] flex-1 flex-col gap-2 rounded-lg p-1 transition-colors",
            isOver && "bg-evergreen/5 ring-1 ring-evergreen/20"
          )}
        >
          {tasks.map((t) => (
            <BoardCard key={t.id} task={t} />
          ))}
          {tasks.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-muted">
              Drop tasks here
            </p>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
