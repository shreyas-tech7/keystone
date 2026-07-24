"use client";

import { useMemo, useState } from "react";
import {
  useHabitsStore,
  doneSetFor,
  currentStreak,
  bestStreak,
} from "@/lib/store/habits";
import type { Habit, HabitLog } from "@/lib/types";
import { Heatmap } from "./heatmap";
import { cn, todayKey } from "@/lib/utils";
import { confirmDialog } from "@/lib/store/confirm";
import { Check, Flame, Trash2 } from "lucide-react";

export function HabitCard({ habit, logs }: { habit: Habit; logs: HabitLog[] }) {
  const toggle = useHabitsStore((s) => s.toggle);
  const removeHabit = useHabitsStore((s) => s.removeHabit);
  const renameHabit = useHabitsStore((s) => s.renameHabit);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(habit.name);

  const done = useMemo(() => doneSetFor(logs, habit.id), [logs, habit.id]);
  const today = todayKey();
  const doneToday = done.has(today);
  const streak = currentStreak(done);
  const best = bestStreak(done);

  async function onDelete() {
    const ok = await confirmDialog({
      title: `Delete “${habit.name}”?`,
      description: "Its check-in history will be removed too.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (ok) await removeHabit(habit.id);
  }

  function commitRename() {
    setEditing(false);
    const trimmed = name.trim();
    if (trimmed && trimmed !== habit.name) renameHabit(habit.id, trimmed);
    else setName(habit.name);
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-sage bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        {editing ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setName(habit.name);
                setEditing(false);
              }
            }}
            className="min-w-0 flex-1 rounded border border-sage bg-surface px-2 py-1 text-sm font-medium text-ink focus:border-evergreen focus:outline-none"
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="min-w-0 flex-1 truncate text-left font-display text-base font-semibold text-ink"
            title="Click to rename"
          >
            {habit.name}
          </button>
        )}
        <button
          onClick={onDelete}
          aria-label="Delete habit"
          className="shrink-0 rounded p-1 text-muted hover:text-danger"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => toggle(habit.id, today)}
          aria-pressed={doneToday}
          aria-label={doneToday ? "Undo today's check-in" : "Check in for today"}
          className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            doneToday
              ? "border-evergreen bg-evergreen text-white"
              : "border-dashed border-sage text-muted hover:border-evergreen hover:text-evergreen"
          )}
        >
          {doneToday ? (
            <Check size={26} className="animate-streak-pop" />
          ) : (
            <span className="text-xs font-medium">Today</span>
          )}
        </button>

        <div>
          <div className="flex items-center gap-1.5">
            <Flame
              size={18}
              className={streak > 0 ? "text-amber" : "text-muted"}
              fill={streak > 0 ? "currentColor" : "none"}
            />
            <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
              {streak}
            </span>
            <span className="text-sm text-muted">
              day{streak === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {doneToday
              ? "Checked in today — nice."
              : "Tap Today to keep the streak going."}
            {best > 0 && ` · Best: ${best}`}
          </p>
        </div>
      </div>

      <Heatmap done={done} onToggle={(key) => toggle(habit.id, key)} />
    </div>
  );
}
