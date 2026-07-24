"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { format, isToday } from "date-fns";
import { useTaskStore } from "@/lib/store/tasks";
import {
  useHabitsStore,
  doneSetFor,
  currentStreak,
} from "@/lib/store/habits";
import { useNotesStore } from "@/lib/store/notes";
import { StatTile } from "./stat-tile";
import { PriorityDot } from "@/components/tasks/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDue, isOverdue, todayKey } from "@/lib/utils";
import {
  CheckSquare,
  CalendarClock,
  Flame,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardView() {
  const tasks = useTaskStore((s) => s.tasks);
  const tasksLoaded = useTaskStore((s) => s.loaded);
  const loadTasks = useTaskStore((s) => s.load);
  const toggleDone = useTaskStore((s) => s.toggleDone);

  const habits = useHabitsStore((s) => s.habits);
  const logs = useHabitsStore((s) => s.logs);
  const habitsLoaded = useHabitsStore((s) => s.loaded);
  const loadHabits = useHabitsStore((s) => s.load);
  const toggleHabit = useHabitsStore((s) => s.toggle);

  const loadNotes = useNotesStore((s) => s.load);

  useEffect(() => {
    void loadTasks();
    void loadHabits();
    void loadNotes();
  }, [loadTasks, loadHabits, loadNotes]);

  const tops = useMemo(() => tasks.filter((t) => !t.parent_task_id), [tasks]);
  const openTasks = tops.filter((t) => t.status !== "done");
  const today = todayKey();

  const todaysTasks = useMemo(
    () =>
      openTasks
        .filter(
          (t) =>
            t.due_date &&
            (isToday(new Date(t.due_date)) || isOverdue(t.due_date, false))
        )
        .sort((a, b) => {
          const ao = isOverdue(a.due_date, false) ? 0 : 1;
          const bo = isOverdue(b.due_date, false) ? 0 : 1;
          if (ao !== bo) return ao - bo;
          return (a.due_date ?? "").localeCompare(b.due_date ?? "");
        }),
    [openTasks]
  );

  const habitStates = habits.map((h) => {
    const set = doneSetFor(logs, h.id);
    return { habit: h, done: set.has(today), streak: currentStreak(set) };
  });
  const habitsDoneToday = habitStates.filter((h) => h.done).length;
  const longestStreak = habitStates.reduce(
    (max, h) => Math.max(max, h.streak),
    0
  );
  const dueTodayCount = openTasks.filter(
    (t) => t.due_date && isToday(new Date(t.due_date))
  ).length;

  const loading = !tasksLoaded && !habitsLoaded;

  return (
    <div>
      <header className="mb-6">
        <p className="text-sm text-muted">
          {format(new Date(), "EEEE, MMMM d")}
        </p>
        <h1 className="mt-0.5 font-display text-2xl font-semibold text-ink">
          {greeting()}.
        </h1>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            icon={CheckSquare}
            label="Open tasks"
            value={openTasks.length}
          />
          <StatTile
            icon={CalendarClock}
            label="Due today"
            value={dueTodayCount}
          />
          <StatTile
            icon={Check}
            label="Habits today"
            value={`${habitsDoneToday}/${habits.length}`}
          />
          <StatTile
            icon={Flame}
            label="Longest streak"
            value={longestStreak}
            hint={longestStreak === 1 ? "day" : "days"}
          />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Today's tasks */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Today
            </h2>
            <Link
              href="/tasks"
              className="flex items-center gap-1 text-sm text-evergreen hover:underline"
            >
              All tasks <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : todaysTasks.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="You're all caught up"
              description="Nothing is due today. Add a due date to a task to see it here."
            />
          ) : (
            <div className="space-y-2">
              {todaysTasks.map((t) => {
                const overdue = isOverdue(t.due_date, false);
                return (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 rounded-lg border border-sage bg-surface p-3"
                  >
                    <button
                      onClick={() => toggleDone(t.id)}
                      aria-label="Mark done"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-sage text-transparent transition-colors hover:border-evergreen"
                    >
                      <Check size={13} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {t.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <PriorityDot priority={t.priority} />
                        <span
                          className={cn(
                            overdue ? "font-medium text-danger" : "text-muted"
                          )}
                        >
                          {overdue ? "Overdue · " : ""}
                          {formatDue(t.due_date)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Habits */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Streaks
            </h2>
            <Link
              href="/habits"
              className="flex items-center gap-1 text-sm text-evergreen hover:underline"
            >
              All habits <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : habits.length === 0 ? (
            <EmptyState
              icon={Flame}
              title="No habits yet"
              description="Build a daily habit and track your streak from here."
            />
          ) : (
            <div className="space-y-2">
              {habitStates.map(({ habit, done, streak }) => (
                <div
                  key={habit.id}
                  className="flex items-center gap-3 rounded-lg border border-sage bg-surface p-3"
                >
                  <button
                    onClick={() => toggleHabit(habit.id, today)}
                    aria-pressed={done}
                    aria-label={done ? "Undo today" : "Check in today"}
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      done
                        ? "border-evergreen bg-evergreen text-white"
                        : "border-dashed border-sage text-muted hover:border-evergreen"
                    )}
                  >
                    {done && <Check size={16} className="animate-streak-pop" />}
                  </button>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                    {habit.name}
                  </span>
                  <span className="flex items-center gap-1 text-sm">
                    <Flame
                      size={15}
                      className={streak > 0 ? "text-amber" : "text-muted"}
                      fill={streak > 0 ? "currentColor" : "none"}
                    />
                    <span className="font-mono tabular-nums text-ink">
                      {streak}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
