"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { useTaskStore } from "@/lib/store/tasks";
import { useNotesStore } from "@/lib/store/notes";
import { useHabitsStore } from "@/lib/store/habits";
import { useFocusStore } from "@/lib/store/focus";
import {
  exportAllJson,
  exportHabitLogsCsv,
  exportHabitsCsv,
  exportNotesCsv,
  exportTasksCsv,
} from "@/lib/export";
import {
  Download,
  FileDown,
  Keyboard,
  Sun,
  Moon,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";

interface ToolRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  buttons: { label: string; onClick: () => void; icon?: LucideIcon }[];
}

function ToolRow({ icon: Icon, title, description, buttons }: ToolRowProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-sage bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-evergreen/10 text-evergreen">
          <Icon size={16} />
        </span>
        <div>
          <p className="text-sm font-medium text-ink">{title}</p>
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {buttons.map((b, i) => (
          <Button
            key={i}
            variant="secondary"
            size="sm"
            onClick={b.onClick}
          >
            {b.icon && <b.icon size={14} />}
            {b.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function SettingsView() {
  const loadTasks = useTaskStore((s) => s.load);
  const loadNotes = useNotesStore((s) => s.load);
  const loadHabits = useHabitsStore((s) => s.load);
  const loadFocus = useFocusStore((s) => s.load);
  const tasks = useTaskStore((s) => s.tasks);
  const notes = useNotesStore((s) => s.notes);
  const habits = useHabitsStore((s) => s.habits);
  const logs = useHabitsStore((s) => s.logs);
  const sessions = useFocusStore((s) => s.sessions);

  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Ensure each store is loaded before we offer an export.
  useEffect(() => {
    void loadTasks();
    void loadNotes();
    void loadHabits();
    void loadFocus();
  }, [loadTasks, loadNotes, loadHabits, loadFocus]);

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Export your data and tune the interface."
      />

      <section className="mb-8">
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted">
          Export
        </h2>
        <div className="space-y-3">
          <ToolRow
            icon={FileDown}
            title="Tasks"
            description={`${tasks.length} task${tasks.length === 1 ? "" : "s"} ready to export.`}
            buttons={[
              {
                label: "CSV",
                onClick: () => exportTasksCsv(tasks),
                icon: Download,
              },
            ]}
          />
          <ToolRow
            icon={FileDown}
            title="Notes"
            description={`${notes.length} note${notes.length === 1 ? "" : "s"} ready to export.`}
            buttons={[
              {
                label: "CSV",
                onClick: () => exportNotesCsv(notes),
                icon: Download,
              },
            ]}
          />
          <ToolRow
            icon={FileDown}
            title="Habits"
            description={`${habits.length} habit${habits.length === 1 ? "" : "s"} and ${logs.length} check-in${logs.length === 1 ? "" : "s"} tracked.`}
            buttons={[
              {
                label: "Habits CSV",
                onClick: () => exportHabitsCsv(habits, logs),
                icon: Download,
              },
              {
                label: "Logs CSV",
                onClick: () => exportHabitLogsCsv(habits, logs),
                icon: Download,
              },
            ]}
          />
          <ToolRow
            icon={FileDown}
            title="Everything"
            description={`Full JSON dump across all stores. ${sessions.length} focus session${sessions.length === 1 ? "" : "s"} included.`}
            buttons={[
              {
                label: "JSON",
                onClick: () =>
                  exportAllJson({
                    tasks,
                    notes,
                    habits,
                    habit_logs: logs,
                  }),
                icon: Download,
              },
            ]}
          />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted">
          Shortcuts
        </h2>
        <div className="space-y-3">
          <ToolRow
            icon={Keyboard}
            title="Command palette"
            description="Open navigation, actions, or capture a task from anywhere."
            buttons={[
              {
                label: "Try it now",
                onClick: () => {
                  // Synthesize the Cmd/Ctrl+K keypress via a custom event the palette listens for.
                  window.dispatchEvent(
                    new KeyboardEvent("keydown", {
                      key: "k",
                      ctrlKey: true,
                      bubbles: true,
                    })
                  );
                },
              },
            ]}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted">
          Appearance
        </h2>
        <div className="space-y-3">
          <ToolRow
            icon={mounted && resolvedTheme === "dark" ? Moon : Sun}
            title="Theme"
            description={
              mounted
                ? `Currently using ${resolvedTheme ?? "system"} theme.`
                : "Theme preference."
            }
            buttons={[
              {
                label: resolvedTheme === "dark" ? "Use light" : "Use dark",
                onClick: () =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark"),
              },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
