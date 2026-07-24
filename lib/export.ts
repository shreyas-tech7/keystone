import type { Habit, HabitLog, Note, TaskWithTags } from "@/lib/types";

/**
 * Quote a CSV value per RFC 4180 and neutralize CSV-formula injection
 * (Excel/Sheets execute cells starting with `=`, `+`, `-`, `@`, TAB, or CR).
 * Every user-supplied cell is prefixed with a single quote when it could
 * be interpreted as a formula.
 */
function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: (keyof T & string)[]
): string {
  const header = columns.join(",");
  const body = rows.map((r) => columns.map((c) => csvCell(r[c])).join(",")).join("\n");
  return `${header}\n${body}`;
}

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // give the download a moment to start before revoking
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function todayStamp() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const TASK_COLUMNS = [
  "id",
  "title",
  "description",
  "status",
  "priority",
  "due_date",
  "completed_at",
  "tags",
  "created_at",
] as const;

const NOTE_COLUMNS = ["id", "title", "content", "created_at", "updated_at"] as const;

const HABIT_COLUMNS = ["id", "name", "target_frequency", "created_at", "total_check_ins"] as const;

const HABIT_LOG_COLUMNS = ["id", "habit_id", "habit_name", "completed_on"] as const;

/** Flatten a TaskWithTags into a row for CSV (joins tag names into one cell). */
function taskRow(t: TaskWithTags) {
  return {
    id: t.id,
    title: t.title,
    description: t.description ?? "",
    status: t.status,
    priority: t.priority,
    due_date: t.due_date ?? "",
    completed_at: t.completed_at ?? "",
    tags: (t.tags ?? []).map((x) => x.name).join("; "),
    created_at: t.created_at,
  };
}

function noteRow(n: Note) {
  return {
    id: n.id,
    title: n.title,
    content: n.content ?? "",
    created_at: n.created_at,
    updated_at: n.updated_at,
  };
}

function habitRow(h: Habit, logs: HabitLog[]) {
  return {
    id: h.id,
    name: h.name,
    target_frequency: h.target_frequency,
    created_at: h.created_at,
    total_check_ins: logs.filter((l) => l.habit_id === h.id).length,
  };
}

function habitLogRow(l: HabitLog, habitName: string) {
  return {
    id: l.id,
    habit_id: l.habit_id,
    habit_name: habitName,
    completed_on: l.completed_on,
  };
}

export interface ExportBundle {
  tasks: TaskWithTags[];
  notes: Note[];
  habits: Habit[];
  habit_logs: HabitLog[];
}

export function exportTasksCsv(tasks: TaskWithTags[]) {
  const csv = toCsv(tasks.map(taskRow) as unknown as Record<string, unknown>[], TASK_COLUMNS as unknown as string[]);
  download(`keystone-tasks-${todayStamp()}.csv`, new Blob([csv], { type: "text/csv;charset=utf-8" }));
}

export function exportNotesCsv(notes: Note[]) {
  const csv = toCsv(notes.map(noteRow) as unknown as Record<string, unknown>[], NOTE_COLUMNS as unknown as string[]);
  download(`keystone-notes-${todayStamp()}.csv`, new Blob([csv], { type: "text/csv;charset=utf-8" }));
}

export function exportHabitsCsv(habits: Habit[], logs: HabitLog[]) {
  const csv = toCsv(
    habits.map((h) => habitRow(h, logs)) as unknown as Record<string, unknown>[],
    HABIT_COLUMNS as unknown as string[]
  );
  download(`keystone-habits-${todayStamp()}.csv`, new Blob([csv], { type: "text/csv;charset=utf-8" }));
}

export function exportHabitLogsCsv(habits: Habit[], logs: HabitLog[]) {
  const byId = new Map(habits.map((h) => [h.id, h.name]));
  const rows = logs.map((l) => habitLogRow(l, byId.get(l.habit_id) ?? ""));
  const csv = toCsv(rows as unknown as Record<string, unknown>[], HABIT_LOG_COLUMNS as unknown as string[]);
  download(`keystone-habit-logs-${todayStamp()}.csv`, new Blob([csv], { type: "text/csv;charset=utf-8" }));
}

export function exportAllJson(bundle: ExportBundle) {
  const payload = {
    exported_at: new Date().toISOString(),
    ...bundle,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  download(`keystone-export-${todayStamp()}.json`, blob);
}
