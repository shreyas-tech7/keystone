"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format, isToday } from "date-fns";
import { useFocusStore } from "@/lib/store/focus";
import { useTaskStore } from "@/lib/store/tasks";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { toast } from "@/lib/store/toast";
import { cn } from "@/lib/utils";
import { Pause, Play, RotateCcw, Square, Timer } from "lucide-react";

const PRESETS = [15, 25, 50];
const RADIUS = 120;
const CIRC = 2 * Math.PI * RADIUS;

export function FocusView() {
  const tasks = useTaskStore((s) => s.tasks);
  const loadTasks = useTaskStore((s) => s.load);
  const sessions = useFocusStore((s) => s.sessions);
  const loadSessions = useFocusStore((s) => s.load);
  const log = useFocusStore((s) => s.log);

  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState<string>("");

  const deadline = useRef<number>(0);
  const sessionStart = useRef<string | null>(null);

  useEffect(() => {
    void loadTasks();
    void loadSessions();
  }, [loadTasks, loadSessions]);

  const total = duration * 60;
  const openTasks = useMemo(
    () => tasks.filter((t) => !t.parent_task_id && t.status !== "done"),
    [tasks]
  );
  const byId = useMemo(
    () => Object.fromEntries(tasks.map((t) => [t.id, t])),
    [tasks]
  );

  // Countdown driven by a wall-clock deadline (immune to interval throttling).
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const left = Math.max(0, Math.round((deadline.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) complete();
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function start() {
    if (running || secondsLeft <= 0) return;
    if (secondsLeft === total) sessionStart.current = new Date().toISOString();
    deadline.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(total);
    sessionStart.current = null;
  }

  function complete() {
    setRunning(false);
    const startedAt = sessionStart.current ?? new Date(Date.now() - total * 1000).toISOString();
    void log({
      task_id: taskId || null,
      duration_minutes: duration,
      started_at: startedAt,
      ended_at: new Date().toISOString(),
    });
    toast.success("Focus session complete", `${duration} minutes logged.`);
    sessionStart.current = null;
    setSecondsLeft(total);
  }

  function endEarly() {
    const elapsed = total - secondsLeft;
    setRunning(false);
    if (elapsed >= 60 && sessionStart.current) {
      void log({
        task_id: taskId || null,
        duration_minutes: Math.round(elapsed / 60),
        started_at: sessionStart.current,
        ended_at: new Date().toISOString(),
      });
      toast.success("Session logged", `${Math.round(elapsed / 60)} minutes.`);
    }
    sessionStart.current = null;
    setSecondsLeft(total);
  }

  function changeDuration(min: number) {
    setDuration(min);
    setRunning(false);
    setSecondsLeft(min * 60);
    sessionStart.current = null;
  }

  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;
  const progressOffset = CIRC * (secondsLeft / total);

  const todaysSessions = sessions.filter((s) => isToday(new Date(s.started_at)));
  const todaysMinutes = todaysSessions.reduce(
    (sum, s) => sum + s.duration_minutes,
    0
  );

  return (
    <div>
      <PageHeader
        title="Focus"
        description="Run a timer and log the time against a task."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Timer */}
        <div className="flex flex-col items-center rounded-lg border border-sage bg-surface p-6">
          <div className="mb-5 flex gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => changeDuration(p)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                  duration === p
                    ? "bg-evergreen text-white"
                    : "border border-sage text-muted hover:bg-sage/50 hover:text-ink"
                )}
              >
                {p} min
              </button>
            ))}
          </div>

          <div className="relative flex h-72 w-72 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 280 280">
              <circle
                cx="140"
                cy="140"
                r={RADIUS}
                fill="none"
                strokeWidth="10"
                className="stroke-sage"
              />
              <circle
                cx="140"
                cy="140"
                r={RADIUS}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                className="stroke-evergreen transition-[stroke-dashoffset] duration-300"
                strokeDasharray={CIRC}
                strokeDashoffset={progressOffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-6xl font-semibold tabular-nums text-ink">
                {mm}:{String(ss).padStart(2, "0")}
              </span>
              <span className="mt-1 text-sm text-muted">
                {running ? "Focusing…" : secondsLeft === total ? "Ready" : "Paused"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2">
            {!running ? (
              <Button onClick={start} className="w-28">
                <Play size={16} /> Start
              </Button>
            ) : (
              <Button onClick={pause} variant="secondary" className="w-28">
                <Pause size={16} /> Pause
              </Button>
            )}
            <Button
              onClick={endEarly}
              variant="secondary"
              size="icon"
              aria-label="End and log"
              disabled={secondsLeft === total}
            >
              <Square size={16} />
            </Button>
            <Button
              onClick={reset}
              variant="ghost"
              size="icon"
              aria-label="Reset"
            >
              <RotateCcw size={16} />
            </Button>
          </div>

          <div className="mt-5 w-full max-w-xs">
            <Select
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              aria-label="Task to focus on"
            >
              <option value="">Focus without a task</option>
              {openTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Sidebar: today + recent */}
        <div className="space-y-4">
          <div className="rounded-lg border border-sage bg-surface p-4">
            <p className="text-xs font-medium text-muted">Today</p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {Math.floor(todaysMinutes / 60)}h {todaysMinutes % 60}m
            </p>
            <p className="text-xs text-muted">
              {todaysSessions.length} session
              {todaysSessions.length === 1 ? "" : "s"} focused
            </p>
          </div>

          <div className="rounded-lg border border-sage bg-surface p-4">
            <p className="mb-2 text-xs font-medium text-muted">Recent sessions</p>
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <Timer size={20} className="mb-2 text-muted" />
                <p className="text-sm text-muted">
                  No sessions yet. Start the timer to log your first.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {sessions.slice(0, 8).map((s) => (
                  <li key={s.id} className="flex items-center gap-2 text-sm">
                    <span className="font-mono tabular-nums text-evergreen">
                      {s.duration_minutes}m
                    </span>
                    <span className="min-w-0 flex-1 truncate text-ink">
                      {s.task_id ? byId[s.task_id]?.title ?? "Task" : "No task"}
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {format(new Date(s.started_at), "MMM d, h:mma")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
