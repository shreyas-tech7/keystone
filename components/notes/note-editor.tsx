"use client";

import { useEffect, useRef, useState } from "react";
import { useNotesStore } from "@/lib/store/notes";
import type { Note } from "@/lib/types";
import { Markdown } from "./markdown";
import { confirmDialog } from "@/lib/store/confirm";
import { cn, relativeTime } from "@/lib/utils";
import { ArrowLeft, Check, Eye, Loader2, PenLine, Trash2 } from "lucide-react";

type SaveState = "idle" | "saving" | "saved";

export function NoteEditor({
  note,
  onBack,
  onDeleted,
}: {
  note: Note;
  onBack?: () => void;
  onDeleted?: () => void;
}) {
  const update = useNotesStore((s) => s.update);
  const remove = useNotesStore((s) => s.remove);

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [save, setSave] = useState<SaveState>("idle");

  const timer = useRef<ReturnType<typeof setTimeout>>();
  const latest = useRef({ title, content });
  const dirty = useRef(false);
  latest.current = { title, content };

  function schedule() {
    dirty.current = true;
    setSave("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      await update(note.id, {
        title: latest.current.title.trim() || "Untitled note",
        content: latest.current.content,
      });
      dirty.current = false;
      setSave("saved");
    }, 700);
  }

  // flush any pending save when switching away / unmounting
  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
      if (dirty.current) {
        void update(note.id, {
          title: latest.current.title.trim() || "Untitled note",
          content: latest.current.content,
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onDelete() {
    const ok = await confirmDialog({
      title: `Delete “${note.title}”?`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (ok) {
      await remove(note.id);
      onDeleted?.();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-sage px-3 py-2">
        {onBack && (
          <button
            onClick={onBack}
            className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-ink lg:hidden"
            aria-label="Back to notes"
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <div className="flex items-center gap-1 rounded-md border border-sage p-0.5">
          <button
            onClick={() => setTab("write")}
            className={cn(
              "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
              tab === "write" ? "bg-evergreen text-white" : "text-muted hover:text-ink"
            )}
          >
            <PenLine size={13} /> Write
          </button>
          <button
            onClick={() => setTab("preview")}
            className={cn(
              "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
              tab === "preview" ? "bg-evergreen text-white" : "text-muted hover:text-ink"
            )}
          >
            <Eye size={13} /> Preview
          </button>
        </div>

        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted">
          {save === "saving" && (
            <>
              <Loader2 size={12} className="animate-spin" /> Saving…
            </>
          )}
          {save === "saved" && (
            <>
              <Check size={12} className="text-evergreen" /> Saved
            </>
          )}
          {save === "idle" && `Edited ${relativeTime(note.updated_at)}`}
        </span>

        <button
          onClick={onDelete}
          className="rounded p-1.5 text-muted hover:bg-sage/50 hover:text-danger"
          aria-label="Delete note"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          schedule();
        }}
        placeholder="Note title"
        className="border-b border-sage bg-transparent px-4 py-3 font-display text-lg font-semibold text-ink placeholder:text-muted focus:outline-none"
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === "write" ? (
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              schedule();
            }}
            placeholder="Start writing… Markdown supported (# headings, **bold**, - lists, [links](url), tables)."
            className="h-full w-full resize-none bg-transparent px-4 py-3 font-mono text-sm leading-relaxed text-ink placeholder:text-muted focus:outline-none"
          />
        ) : content.trim() ? (
          <div className="px-4 py-3">
            <Markdown>{content}</Markdown>
          </div>
        ) : (
          <p className="px-4 py-3 text-sm text-muted">
            Nothing to preview yet — switch to Write and add some markdown.
          </p>
        )}
      </div>
    </div>
  );
}
