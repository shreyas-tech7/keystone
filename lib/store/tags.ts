import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Tag } from "@/lib/types";
import { toast } from "@/lib/store/toast";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

// Palette drawn from the design tokens (see DESIGN.md).
export const TAG_COLORS = [
  "#1F6B5C", // evergreen
  "#D9982B", // amber
  "#C2543C", // clay
  "#5B8A80", // teal
  "#7C6BA8", // plum
  "#4C7BA6", // slate blue
];

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return TAG_COLORS[Math.abs(h) % TAG_COLORS.length];
}

interface TagStore {
  tags: Tag[];
  loaded: boolean;
  load: (force?: boolean) => Promise<void>;
  create: (name: string) => Promise<Tag | null>;
  remove: (id: string) => Promise<void>;
  /** Realtime upsert for the `tags` table. */
  applyRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: Tag | null;
    old: { id: string } | null;
  }) => void;
}

export const useTagStore = create<TagStore>((set, get) => ({
  tags: [],
  loaded: false,
  load: async (force) => {
    if (get().loaded && !force) return;
    const { data, error } = await db()
      .from("tags")
      .select("*")
      .order("name");
    if (error) {
      toast.error("Couldn't load tags", error.message);
      return;
    }
    set({ tags: data ?? [], loaded: true });
  },
  create: async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const existing = get().tags.find(
      (t) => t.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) return existing;

    const { data, error } = await db()
      .from("tags")
      .insert({ name: trimmed, color: colorFor(trimmed) })
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Couldn't create tag", error?.message);
      return null;
    }
    set((s) => ({ tags: [...s.tags, data].sort((a, b) => a.name.localeCompare(b.name)) }));
    return data;
  },
  remove: async (id) => {
    const prev = get().tags;
    set({ tags: prev.filter((t) => t.id !== id) });
    const { error } = await db().from("tags").delete().eq("id", id);
    if (error) {
      set({ tags: prev });
      toast.error("Couldn't delete tag", error.message);
    }
  },

  applyRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { tags: s.tags.filter((t) => t.id !== old.id) };
      }
      if (!newRow) return s;
      const idx = s.tags.findIndex((t) => t.id === newRow.id);
      if (idx === -1) {
        return {
          tags: [...s.tags, newRow].sort((a, b) => a.name.localeCompare(b.name)),
        };
      }
      const next = s.tags.slice();
      next[idx] = newRow;
      return { tags: next };
    });
  },
}));
