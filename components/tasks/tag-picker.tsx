"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTagStore } from "@/lib/store/tags";
import type { Tag } from "@/lib/types";
import { TagChip } from "./badges";
import { Plus, Tag as TagIcon } from "lucide-react";

export function TagPicker({
  value,
  onChange,
}: {
  value: Tag[];
  onChange: (tags: Tag[]) => void;
}) {
  const { tags, load, create } = useTagStore();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const selectedIds = new Set(value.map((t) => t.id));
  const matches = useMemo(
    () =>
      tags.filter(
        (t) =>
          !selectedIds.has(t.id) &&
          t.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tags, query, value]
  );
  const trimmed = query.trim();
  const canCreate =
    !!trimmed && !tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase());

  function addTag(t: Tag) {
    onChange([...value, t]);
    setQuery("");
  }

  async function createAndAdd() {
    const t = await create(trimmed);
    if (t) addTag(t);
  }

  return (
    <div ref={ref} className="relative">
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((t) => (
            <TagChip
              key={t.id}
              tag={t}
              onRemove={() => onChange(value.filter((x) => x.id !== t.id))}
            />
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 rounded-md border border-sage bg-surface px-2.5">
        <TagIcon size={15} className="text-muted" />
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (matches[0]) addTag(matches[0]);
              else if (canCreate) void createAndAdd();
            }
          }}
          placeholder="Add a tag…"
          className="h-9 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
      </div>

      {open && (matches.length > 0 || canCreate) && (
        <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-sage bg-surface p-1 shadow-raised">
          {matches.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => addTag(t)}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-sage/50"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: t.color ?? "#5B8A80" }}
              />
              {t.name}
            </button>
          ))}
          {canCreate && (
            <button
              type="button"
              onClick={() => void createAndAdd()}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-evergreen hover:bg-sage/50"
            >
              <Plus size={14} />
              Create “{trimmed}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}
