"use client";

import { useEffect, useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { eachDayOfInterval, format, isThisWeek, subDays } from "date-fns";
import { useTaskStore } from "@/lib/store/tasks";
import { useHabitsStore } from "@/lib/store/habits";
import { useFocusStore } from "@/lib/store/focus";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/dashboard/stat-tile";
import { EmptyState } from "@/components/ui/empty-state";
import { todayKey } from "@/lib/utils";
import { BarChart3, CheckCircle2, Flame, Timer, Target } from "lucide-react";

const tooltipStyle = {
  background: "rgb(var(--surface))",
  border: "1px solid rgb(var(--sage))",
  borderRadius: 8,
  color: "rgb(var(--ink))",
  fontSize: 12,
};
const axisTick = { fill: "rgb(var(--muted))", fontSize: 11 };

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-sage bg-surface p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      <div className="h-56 w-full">{children}</div>
    </div>
  );
}

export function AnalyticsView() {
  const tasks = useTaskStore((s) => s.tasks);
  const loadTasks = useTaskStore((s) => s.load);
  const habits = useHabitsStore((s) => s.habits);
  const logs = useHabitsStore((s) => s.logs);
  const loadHabits = useHabitsStore((s) => s.load);
  const sessions = useFocusStore((s) => s.sessions);
  const loadFocus = useFocusStore((s) => s.load);

  useEffect(() => {
    void loadTasks();
    void loadHabits();
    void loadFocus();
  }, [loadTasks, loadHabits, loadFocus]);

  const tops = useMemo(() => tasks.filter((t) => !t.parent_task_id), [tasks]);

  const days14 = useMemo(
    () => eachDayOfInterval({ start: subDays(new Date(), 13), end: new Date() }),
    []
  );
  const days30 = useMemo(
    () => eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() }),
    []
  );

  const completedByDay = useMemo(
    () =>
      days14.map((d) => {
        const key = todayKey(d);
        const value = tasks.filter(
          (t) => t.completed_at && todayKey(new Date(t.completed_at)) === key
        ).length;
        return { label: format(d, "MMM d"), value };
      }),
    [days14, tasks]
  );

  const focusByDay = useMemo(
    () =>
      days14.map((d) => {
        const key = todayKey(d);
        const value = sessions
          .filter((s) => todayKey(new Date(s.started_at)) === key)
          .reduce((sum, s) => sum + s.duration_minutes, 0);
        return { label: format(d, "MMM d"), value };
      }),
    [days14, sessions]
  );

  const habitByDay = useMemo(
    () =>
      days30.map((d) => {
        const key = todayKey(d);
        const value = logs.filter((l) => l.completed_on === key).length;
        return { label: format(d, "MMM d"), value };
      }),
    [days30, logs]
  );

  const statusData = useMemo(() => {
    const counts = { todo: 0, "in-progress": 0, done: 0 };
    for (const t of tops) counts[t.status] += 1;
    return [
      { name: "To do", value: counts.todo, color: "rgb(var(--muted))" },
      { name: "In progress", value: counts["in-progress"], color: "rgb(var(--amber))" },
      { name: "Done", value: counts.done, color: "rgb(var(--evergreen))" },
    ];
  }, [tops]);

  const doneCount = tops.filter((t) => t.status === "done").length;
  const completionRate =
    tops.length > 0 ? Math.round((doneCount / tops.length) * 100) : 0;
  const focusThisWeek = sessions
    .filter((s) => isThisWeek(new Date(s.started_at), { weekStartsOn: 0 }))
    .reduce((sum, s) => sum + s.duration_minutes, 0);
  const checkinsThisWeek = logs.filter((l) =>
    isThisWeek(new Date(l.completed_on), { weekStartsOn: 0 })
  ).length;

  const hasData =
    tasks.length > 0 || sessions.length > 0 || logs.length > 0 || habits.length > 0;

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="How your effort adds up over time."
      />

      {!hasData ? (
        <EmptyState
          icon={BarChart3}
          title="No data to chart yet"
          description="Complete a few tasks, check in on habits, and run some focus sessions. Your trends will show up here."
        />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              icon={CheckCircle2}
              label="Completion rate"
              value={`${completionRate}%`}
              hint={`${doneCount} of ${tops.length} done`}
            />
            <StatTile
              icon={Timer}
              label="Focus this week"
              value={`${Math.floor(focusThisWeek / 60)}h ${focusThisWeek % 60}m`}
            />
            <StatTile
              icon={Flame}
              label="Check-ins this week"
              value={checkinsThisWeek}
            />
            <StatTile icon={Target} label="Active habits" value={habits.length} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Tasks completed · last 14 days">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={completedByDay} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--sage))" vertical={false} />
                  <XAxis dataKey="label" tick={axisTick} interval={2} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={28} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgb(var(--sage) / 0.3)" }} />
                  <Bar dataKey="value" name="Completed" fill="rgb(var(--evergreen))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Focus minutes · last 14 days">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={focusByDay} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--sage))" vertical={false} />
                  <XAxis dataKey="label" tick={axisTick} interval={2} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={28} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgb(var(--sage) / 0.3)" }} />
                  <Bar dataKey="value" name="Minutes" fill="rgb(var(--amber))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Habit check-ins · last 30 days">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={habitByDay} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--sage))" vertical={false} />
                  <XAxis dataKey="label" tick={axisTick} interval={5} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={28} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="value" name="Check-ins" stroke="rgb(var(--evergreen))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Task status breakdown">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
