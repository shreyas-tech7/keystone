"use client";

import { useEffect, useMemo, useState } from "react";
import { useNotesStore } from "@/lib/store/notes";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { NoteEditor } from "./note-editor";
import { cn, relativeTime } from "@/lib/utils";
import { NotebookPen, Plus, Search, FileText } from "lucide-react";

function snippet(content: string | null) {
  if (!content) return "No additional text";
  const clean = content
    .replace(/[#>*_`~\-]+/g, " ")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return clean.slice(0, 90) || "No additional text";
}

export function NotesView() {
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const loading = useNotesStore((s) => s.loading);
  const load = useNotesStore((s) => s.load);
  const add = useNotesStore((s) => s.add);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.content ?? "").toLowerCase().includes(q)
    );
  }, [notes, search]);

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  async function newNote() {
    setCreating(true);
    const n = await add();
    setCreating(false);
    if (n) setSelectedId(n.id);
  }

  return (
    <div>
      <PageHeader
        title="Notes"
        description="Markdown notes for everything that isn't a checkbox."
        action={
          <Button onClick={newNote} loading={creating}>
            <Plus size={16} /> New note
          </Button>
        }
      />

      {loading && !loaded ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="No notes yet"
          description="Jot down an idea, a meeting summary, or a running log. Markdown is fully supported."
          action={
            <Button onClick={newNote} loading={creating}>
              <Plus size={16} /> Write your first note
            </Button>
          }
        />
      ) : (
        <div className="grid overflow-hidden rounded-lg border border-sage bg-surface lg:grid-cols-[300px_1fr] h-[calc(100vh-14rem)] min-h-[460px]">
          {/* List */}
          <div
            className={cn(
              "flex min-h-0 flex-col border-sage lg:border-r",
              selectedId && "hidden lg:flex"
            )}
          >
            <div className="relative border-b border-sage p-2">
              <Search
                size={15}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes…"
                className="h-9 border-0 pl-8 focus:border-0"
              />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-2 py-6 text-center text-sm text-muted">
                  No notes match “{search}”.
                </p>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((n) => (
                    <li key={n.id}>
                      <button
                        onClick={() => setSelectedId(n.id)}
                        className={cn(
                          "w-full rounded-md px-3 py-2.5 text-left transition-colors",
                          n.id === selectedId
                            ? "bg-evergreen/10"
                            : "hover:bg-sage/40"
                        )}
                      >
                        <p className="truncate text-sm font-medium text-ink">
                          {n.title || "Untitled note"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {snippet(n.content)}
                        </p>
                        <p className="mt-1 text-[11px] text-muted/80">
                          {relativeTime(n.updated_at)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Detail */}
          <div
            className={cn(
              "min-h-0",
              selectedId ? "block" : "hidden lg:block"
            )}
          >
            {selected ? (
              <NoteEditor
                key={selected.id}
                note={selected}
                onBack={() => setSelectedId(null)}
                onDeleted={() => setSelectedId(null)}
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6">
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-evergreen/10 text-evergreen">
                    <FileText size={20} />
                  </div>
                  <p className="text-sm font-medium text-ink">
                    Select a note to read or edit
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Or create a new one to get started.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
