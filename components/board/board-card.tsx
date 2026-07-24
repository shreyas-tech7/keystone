"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { TaskWithTags } from "@/lib/types";
import { PriorityDot, TagChip } from "@/components/tasks/badges";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { CalendarClock, GripVertical } from "lucide-react";

export function BoardCard({
  task,
  overlay,
}: {
  task: TaskWithTags;
  overlay?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const done = task.status === "done";
  const overdue = isOverdue(task.due_date, done);
  const due = formatDue(task.due_date);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group touch-none rounded-lg border border-sage bg-surface p-3 shadow-soft",
        isDragging && !overlay && "opacity-40",
        overlay ? "cursor-grabbing shadow-raised" : "cursor-grab"
      )}
    >
      <div className="flex items-start gap-1.5">
        <GripVertical
          size={14}
          className="mt-0.5 shrink-0 text-muted/50 group-hover:text-muted"
        />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm font-medium text-ink",
              done && "text-muted line-through"
            )}
          >
            {task.title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <PriorityDot priority={task.priority} />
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
            {task.tags.map((t) => (
              <TagChip key={t.id} tag={t} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
