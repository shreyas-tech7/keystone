import { cn } from "@/lib/utils";
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  type Priority,
  type TaskStatus,
  type Tag,
} from "@/lib/types";
import { X } from "lucide-react";

const DOT: Record<Priority, string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
};

export function PriorityDot({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn("inline-block h-2 w-2 rounded-full", DOT[priority])}
      title={`${PRIORITY_LABEL[priority]} priority`}
    />
  );
}

const STATUS_STYLE: Record<TaskStatus, string> = {
  todo: "bg-sage/60 text-muted",
  "in-progress": "bg-amber/15 text-amber",
  done: "bg-evergreen/15 text-evergreen",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        STATUS_STYLE[status]
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function TagChip({
  tag,
  onRemove,
}: {
  tag: Tag;
  onRemove?: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-sage bg-surface px-2 py-0.5 text-xs text-ink">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: tag.color ?? "#5B8A80" }}
      />
      {tag.name}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="-mr-0.5 rounded-full text-muted hover:text-ink"
          aria-label={`Remove ${tag.name}`}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
}
