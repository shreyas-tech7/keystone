import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Note } from "@/lib/types";
import { toast } from "@/lib/store/toast";

let _db: ReturnType<typeof createClient> | null = null;
const db = () => (_db ??= createClient());

interface NotesStore {
  notes: Note[];
  loaded: boolean;
  loading: boolean;
  load: (force?: boolean) => Promise<void>;
  add: () => Promise<Note | null>;
  update: (id: string, patch: Partial<Pick<Note, "title" | "content">>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  applyRealtime: (payload: {
    eventType: "INSERT" | "UPDATE" | "DELETE";
    new: Note | null;
    old: { id: string } | null;
  }) => void;
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  notes: [],
  loaded: false,
  loading: false,

  load: async (force) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true });
    const { data, error } = await db()
      .from("notes")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) {
      set({ loading: false });
      toast.error("Couldn't load notes", error.message);
      return;
    }
    set({ notes: data ?? [], loaded: true, loading: false });
  },

  add: async () => {
    const { data, error } = await db()
      .from("notes")
      .insert({ title: "Untitled note", content: "" })
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Couldn't create note", error?.message);
      return null;
    }
    set((s) => ({ notes: [data, ...s.notes] }));
    return data;
  },

  update: async (id, patch) => {
    const prev = get().notes;
    const now = new Date().toISOString();
    set({
      notes: prev
        .map((n) => (n.id === id ? { ...n, ...patch, updated_at: now } : n))
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    });
    const { error } = await db().from("notes").update(patch).eq("id", id);
    if (error) {
      set({ notes: prev });
      toast.error("Couldn't save note", error.message);
    }
  },

  remove: async (id) => {
    const prev = get().notes;
    set({ notes: prev.filter((n) => n.id !== id) });
    const { error } = await db().from("notes").delete().eq("id", id);
    if (error) {
      set({ notes: prev });
      toast.error("Couldn't delete note", error.message);
    }
  },

  applyRealtime: ({ eventType, new: newRow, old }) => {
    set((s) => {
      if (eventType === "DELETE" && old) {
        return { notes: s.notes.filter((n) => n.id !== old.id) };
      }
      if (!newRow) return s;
      const rest = s.notes.filter((n) => n.id !== newRow.id);
      return {
        notes: [newRow, ...rest].sort((a, b) =>
          b.updated_at.localeCompare(a.updated_at)
        ),
      };
    });
  },
}));
