"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useGoalsStore } from "@/lib/store/goals";
import type { Goal } from "@/lib/types";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { GoalEditor } from "./goal-editor";
import { confirmDialog } from "@/lib/store/confirm";
import { cn } from "@/lib/utils";
import { Target, Plus, Minus, Pencil, Trash2, Check } from "lucide-react";

function GoalCard({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const adjust = useGoalsStore((s) => s.adjust);
  const remove = useGoalsStore((s) => s.remove);

  const target = goal.target_value ?? 0;
  const current = Number(goal.current_value);
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const done = target > 0 && current >= target;

  async function onDelete() {
    const ok = await confirmDialog({
      title: `Delete “${goal.title}”?`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (ok) await remove(goal.id);
  }

  return (
    <div className="rounded-lg border border-sage bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-ink">
            {goal.title}
            {done && (
              <span className="inline-flex items-center gap-1 rounded-full bg-evergreen/15 px-2 py-0.5 text-xs font-medium text-evergreen">
                <Check size={12} /> Done
              </span>
            )}
          </h3>
          {goal.due_date && (
            <p className="mt-0.5 text-xs text-muted">
              Target date {format(new Date(goal.due_date), "MMM d, yyyy")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            onClick={onEdit}
            aria-label="Edit goal"
            className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-ink"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            aria-label="Delete goal"
            className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-danger"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="font-mono text-lg font-semibold tabular-nums text-ink">
            {current}
            <span className="text-muted"> / {goal.target_value ?? "—"}</span>
            {goal.unit && <span className="ml-1 text-sm text-muted">{goal.unit}</span>}
          </span>
          <span className="text-sm font-medium text-evergreen">{pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-sage">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              done ? "bg-evergreen" : "bg-amber"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => adjust(goal.id, -1)}
          aria-label="Decrease by one"
        >
          <Minus size={15} />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => adjust(goal.id, 1)}
          aria-label="Increase by one"
        >
          <Plus size={15} /> Log progress
        </Button>
      </div>
    </div>
  );
}

export function GoalsView() {
  const goals = useGoalsStore((s) => s.goals);
  const loaded = useGoalsStore((s) => s.loaded);
  const loading = useGoalsStore((s) => s.loading);
  const load = useGoalsStore((s) => s.load);

  const [editor, setEditor] = useState<{ goal: Goal | null } | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <PageHeader
        title="Goals"
        description="Track the numbers that matter over time."
        action={
          <Button onClick={() => setEditor({ goal: null })}>
            <Plus size={16} /> New goal
          </Button>
        }
      />

      {loading && !loaded ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Set a target you're working toward — books read, miles run, dollars saved — and watch the bar fill up."
          action={
            <Button onClick={() => setEditor({ goal: null })}>
              <Plus size={16} /> Add your first goal
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} onEdit={() => setEditor({ goal: g })} />
          ))}
        </div>
      )}

      {editor && (
        <GoalEditor
          key={editor.goal?.id ?? "new"}
          goal={editor.goal}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
