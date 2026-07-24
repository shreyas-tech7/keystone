"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { createClient } from "@/lib/supabase/client";
import { useTaskStore } from "@/lib/store/tasks";
import { useNotesStore } from "@/lib/store/notes";
import { useHabitsStore } from "@/lib/store/habits";
import { useGoalsStore } from "@/lib/store/goals";
import { ALL_NAV } from "@/components/shell/nav-items";
import {
  ArrowRight,
  CheckSquare,
  Download,
  Flame,
  LogOut,
  Moon,
  NotebookPen,
  Plus,
  Search,
  Sparkles,
  Sun,
  Target,
  Timer,
  type LucideIcon,
} from "lucide-react";
import {
  exportAllJson,
  exportHabitLogsCsv,
  exportHabitsCsv,
  exportNotesCsv,
  exportTasksCsv,
} from "@/lib/export";
import { todayKey } from "@/lib/utils";
import { toast } from "@/lib/store/toast";

const RECENT_KEY = "keystone:recent-palette";

type PaletteItem = {
  id: string;
  label: string;
  group: "Navigate" | "Actions" | "Tip";
  icon: LucideIcon;
  hint?: string;
  perform: () => void | Promise<void>;
};

function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeRecent(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, 5)));
  } catch {
    // ignore quota / privacy-mode errors
  }
}

export function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");  const inputRef = useRef<HTMLInputElement>(null);
  // Stable ref for the latest open value so the keydown listener never reads
  // a stale closure and doesn't need to re-attach on every open/close.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Global Cmd/Ctrl+K shortcut — register once for the lifetime of the page.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (isCmdK) {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (e.key === "Escape" && openRef.current) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Focus the input when opened, reset search on close.
  useEffect(() => {
    if (open) {
      // microtask so the input has mounted
      queueMicrotask(() => inputRef.current?.focus());
    } else {
      setSearch("");
    }
  }, [open]);

  async function quickAddTask(title: string) {
    const t = title.trim();
    if (!t) return;
    const task = await useTaskStore.getState().add({ title: t });
    if (task) {
      toast.success("Task added", t);
      router.push("/tasks");
    }
  }

  const quickAddNote = useCallback(async () => {
    const n = await useNotesStore.getState().add();
    if (n) router.push("/notes");
  }, [router]);

  const quickAddHabit = useCallback(() => {
    router.push("/habits");
  }, [router]);

  const quickAddGoal = useCallback(() => {
    router.push("/goals");
  }, [router]);

  const quickStartFocus = useCallback(() => {
    router.push("/focus");
  }, [router]);

  const tasks = useTaskStore((s) => s.tasks);
  const notes = useNotesStore((s) => s.notes);
  const habits = useHabitsStore((s) => s.habits);
  const logs = useHabitsStore((s) => s.logs);
  const goals = useGoalsStore((s) => s.goals);

  const isQuickAdd = search.trimStart().startsWith("> ");
  const quickAddText = isQuickAdd ? search.trimStart().slice(2) : "";

  // Navigation items.
  const navItems: PaletteItem[] = useMemo(
    () =>
      ALL_NAV.map((n) => ({
        id: `nav:${n.href}`,
        label: `Go to ${n.label}`,
        group: "Navigate",
        icon: n.icon,
        hint: n.href,
        perform: () => router.push(n.href),
      })),
    [router]
  );

  // Action items.
  const actionBase: PaletteItem[] = useMemo(
    () => [
      {
        id: "act:new-task",
        label: "Add task…",
        group: "Actions",
        icon: CheckSquare,
        hint: "Tip: type > to capture as task",
        perform: () => setSearch("> "),
      },
      {
        id: "act:new-note",
        label: "New note",
        group: "Actions",
        icon: NotebookPen,
        perform: () => void quickAddNote(),
      },
      {
        id: "act:new-habit",
        label: "New habit",
        group: "Actions",
        icon: Flame,
        perform: () => void quickAddHabit(),
      },
      {
        id: "act:new-goal",
        label: "New goal",
        group: "Actions",
        icon: Target,
        perform: () => void quickAddGoal(),
      },
      {
        id: "act:focus",
        label: "Start a focus session",
        group: "Actions",
        icon: Timer,
        perform: () => void quickStartFocus(),
      },
      {
        id: "act:theme",
        label:
          resolvedTheme === "dark"
            ? "Switch to light theme"
            : "Switch to dark theme",
        group: "Actions",
        icon: resolvedTheme === "dark" ? Sun : Moon,
        perform: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "act:export-tasks",
        label: "Export tasks (CSV)",
        group: "Actions",
        icon: Download,
        perform: () => exportTasksCsv(tasks),
      },
      {
        id: "act:export-notes",
        label: "Export notes (CSV)",
        group: "Actions",
        icon: Download,
        perform: () => exportNotesCsv(notes),
      },
      {
        id: "act:export-habits",
        label: "Export habits (CSV)",
        group: "Actions",
        icon: Download,
        perform: () => exportHabitsCsv(habits, logs),
      },
      {
        id: "act:export-habit-logs",
        label: "Export habit logs (CSV)",
        group: "Actions",
        icon: Download,
        perform: () => exportHabitLogsCsv(habits, logs),
      },
      {
        id: "act:export-all",
        label: "Export everything (JSON)",
        group: "Actions",
        icon: Download,
        perform: () =>
          exportAllJson({
            tasks,
            notes,
            habits,
            habit_logs: logs,
          }),
      },
      {
        id: "act:signout",
        label: "Sign out",
        group: "Actions",
        icon: LogOut,
        perform: async () => {
          const supabase = createClient();
          await supabase.auth.signOut();
          router.replace("/login");
          router.refresh();
        },
      },
    ],
    [
      resolvedTheme,
      router,
      setTheme,
      tasks,
      notes,
      habits,
      logs,
      quickAddGoal,
      quickAddHabit,
      quickAddNote,
      quickStartFocus,
    ]
  );

  // Search-as-data items (only shown when user has typed something).
  const searchItems: PaletteItem[] = useMemo(() => {
    if (!search.trim() || isQuickAdd) return [];
    const q = search.trim().toLowerCase();
    const ql = q.length;
    const matches = [
      ...tasks.map((t) => ({
        id: `task:${t.id}`,
        label: t.title,
        group: "Tip" as const,
        icon: CheckSquare,
        hint: `Task · ${t.status}`,
        perform: () => router.push("/tasks"),
      })),
      ...notes.map((n) => ({
        id: `note:${n.id}`,
        label: n.title || "Untitled note",
        group: "Tip" as const,
        icon: NotebookPen,
        hint: "Note",
        // TODO: dispatch a custom event for notes view to focus this id
        perform: () => router.push("/notes"),
      })),
      ...habits.map((h) => ({
        id: `habit:${h.id}`,
        label: h.name,
        group: "Tip" as const,
        icon: Flame,
        hint: "Habit",
        perform: () => router.push("/habits"),
      })),
      ...goals.map((g) => ({
        id: `goal:${g.id}`,
        label: g.title,
        group: "Tip" as const,
        icon: Target,
        hint: "Goal",
        perform: () => router.push("/goals"),
      })),
    ].filter((m) => ql === 0 || m.label.toLowerCase().includes(q));
    return matches.slice(0, 8);
  }, [search, isQuickAdd, tasks, notes, habits, goals, router]);

  // Recent items (last 5 completed ids).
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    setRecent(readRecent());
  }, [open]);

  const recentItems = useMemo(() => {
    const allItems = [...navItems, ...actionBase];
    const map = new Map(allItems.map((i) => [i.id, i]));
    return recent
      .map((id) => map.get(id))
      .filter((i): i is PaletteItem => !!i);
  }, [recent, navItems, actionBase]);

  function recordRecent(id: string) {
    setRecent((r) => {
      const next = [id, ...r.filter((x) => x !== id)].slice(0, 5);
      writeRecent(next);
      return next;
    });
  }

  async function runItem(item: PaletteItem) {
    setOpen(false);
    recordRecent(item.id);
    await item.perform();
  }

  async function submitQuickAdd() {
    const t = quickAddText.trim();
    if (!t) return;
    setOpen(false);
    setSearch("");
    await quickAddTask(t);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 px-3 pt-[10vh] sm:pt-[18vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-sage bg-surface shadow-raised animate-slide-up">
        <Command
          className="flex flex-col"
          // When in quick-add mode, force-disable cmdk filtering so the
          // entire "> submit essay Friday" string flows through to input.
          shouldFilter={!isQuickAdd}
        >
          {isQuickAdd ? (
            <div className="flex items-center gap-2 border-b border-sage px-4 py-3">
              <Plus size={16} className="text-evergreen" />
              <input
                ref={inputRef}
                value={quickAddText}
                onChange={(e) => setSearch(`> ${e.target.value}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void submitQuickAdd();
                  }
                }}
                placeholder="Task title… press Enter to save"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <kbd className="rounded bg-sage px-1.5 py-0.5 font-mono text-[10px] text-muted">
                Enter
              </kbd>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-b border-sage px-4 py-3">
              <Search size={16} className="text-muted" />
              <Command.Input
                ref={inputRef}
                value={search}
                onValueChange={setSearch}
                placeholder="Search, jump to a page, or run an action…"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <kbd className="rounded bg-sage px-1.5 py-0.5 font-mono text-[10px] text-muted">
                Esc
              </kbd>
            </div>
          )}

          {!isQuickAdd && (
            <Command.List className="max-h-[60vh] overflow-y-auto p-1.5">
              <Command.Empty className="px-3 py-6 text-center text-sm text-muted">
                No matches. Try a nav item, an action, or type
                <kbd className="mx-1 rounded bg-sage px-1 font-mono text-[11px]">
                  &gt;
                </kbd>
                to add a task.
              </Command.Empty>

              {recentItems.length > 0 && (
                <Command.Group
                  heading="Recent"
                  className="px-1 pt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
                >
                  {recentItems.map((item) => (
                    <Row key={item.id} item={item} onSelect={runItem} />
                  ))}
                </Command.Group>
              )}

              <Command.Group
                heading="Navigate"
                className="px-1 pt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                {navItems.map((item) => (
                  <Row key={item.id} item={item} onSelect={runItem} />
                ))}
              </Command.Group>

              <Command.Group
                heading="Actions"
                className="px-1 pt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                {actionBase.map((item) => (
                  <Row key={item.id} item={item} onSelect={runItem} />
                ))}
              </Command.Group>

              {searchItems.length > 0 && (
                <Command.Group
                  heading="Matches in your data"
                  className="px-1 pt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
                >
                  {searchItems.map((item) => (
                    <Row key={item.id} item={item} onSelect={runItem} />
                  ))}
                </Command.Group>
              )}
            </Command.List>
          )}

          {!isQuickAdd && (
            <div className="flex items-center justify-between gap-2 border-t border-sage bg-paper/50 px-3 py-2 text-[11px] text-muted">
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} />
                Tip: type
                <kbd className="rounded bg-sage px-1 font-mono">&gt;</kbd>
                then a title to add a task from here.
              </span>
              <span className="hidden items-center gap-2 sm:flex">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
              </span>
            </div>
          )}
        </Command>
      </div>
    </div>
  );
}

function Row({
  item,
  onSelect,
}: {
  item: PaletteItem;
  onSelect: (item: PaletteItem) => void | Promise<void>;
}) {
  const Icon = item.icon;
  return (
    <Command.Item
      value={`${item.label} ${item.hint ?? ""}`}
      onSelect={() => onSelect(item)}
      className="group flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm text-ink aria-selected:bg-evergreen/10 aria-selected:text-evergreen"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sage/60 text-muted">
        <Icon size={14} />
      </span>
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.hint && (
        <span className="hidden truncate text-xs text-muted sm:inline">
          {item.hint}
        </span>
      )}
      <ArrowRight
        size={14}
        className="shrink-0 text-muted opacity-0 transition-opacity aria-selected:opacity-100 group-aria-selected:opacity-100"
      />
      {item.group === "Tip" && (
        <span className="shrink-0 text-[10px] text-muted">{todayKey()}</span>
      )}
    </Command.Item>
  );
}
