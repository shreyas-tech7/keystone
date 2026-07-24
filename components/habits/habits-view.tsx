"use client";

import { useEffect, useState } from "react";
import { useHabitsStore } from "@/lib/store/habits";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { HabitCard } from "./habit-card";
import { Flame, Plus } from "lucide-react";

export function HabitsView() {
  const habits = useHabitsStore((s) => s.habits);
  const logs = useHabitsStore((s) => s.logs);
  const loaded = useHabitsStore((s) => s.loaded);
  const loading = useHabitsStore((s) => s.loading);
  const load = useHabitsStore((s) => s.load);
  const addHabit = useHabitsStore((s) => s.addHabit);

  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    void load();
  }, [load]);

  async function add() {
    const n = name.trim();
    if (!n) return;
    setAdding(true);
    setName("");
    await addHabit(n);
    setAdding(false);
  }

  return (
    <div>
      <PageHeader
        title="Habits"
        description="Small daily wins. Keep the chain unbroken."
      />

      <div className="mb-5 flex items-center gap-2 rounded-lg border border-sage bg-surface p-2">
        <Flame size={18} className="ml-1 text-muted" />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void add();
          }}
          placeholder="Name a habit — e.g. “Read 20 minutes”"
          className="h-8 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
        {name.trim() && (
          <Button size="sm" onClick={add} loading={adding}>
            <Plus size={15} /> Add
          </Button>
        )}
      </div>

      {loading && !loaded ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : habits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits yet"
          description="Start with one small thing you want to do every day. The streak grid makes it satisfying to keep going."
          action={
            <p className="text-sm text-muted">
              Type a habit above and press Enter.
            </p>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {habits.map((h) => (
            <HabitCard key={h.id} habit={h} logs={logs} />
          ))}
        </div>
      )}
    </div>
  );
}
