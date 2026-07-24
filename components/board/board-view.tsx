"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useTaskStore } from "@/lib/store/tasks";
import {
  STATUSES,
  STATUS_LABEL,
  type TaskStatus,
  type TaskWithTags,
} from "@/lib/types";
import { PageHeader } from "@/components/shell/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { BoardColumn } from "./board-column";
import { BoardCard } from "./board-card";
import { KanbanSquare } from "lucide-react";

type Columns = Record<TaskStatus, string[]>;

const emptyColumns = (): Columns => ({
  todo: [],
  "in-progress": [],
  done: [],
});

export function BoardView() {
  const tasks = useTaskStore((s) => s.tasks);
  const loaded = useTaskStore((s) => s.loaded);
  const loading = useTaskStore((s) => s.loading);
  const load = useTaskStore((s) => s.load);
  const update = useTaskStore((s) => s.update);

  const [columns, setColumns] = useState<Columns>(emptyColumns());
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  const tops = useMemo(() => tasks.filter((t) => !t.parent_task_id), [tasks]);
  const byId = useMemo(
    () => Object.fromEntries(tops.map((t) => [t.id, t])) as Record<string, TaskWithTags>,
    [tops]
  );

  // Sync columns from the store whenever tasks change and we're not dragging.
  useEffect(() => {
    if (activeId) return;
    const next = emptyColumns();
    const sorted = [...tops].sort((a, b) => {
      const ap = a.position ?? Number.MAX_SAFE_INTEGER;
      const bp = b.position ?? Number.MAX_SAFE_INTEGER;
      if (ap !== bp) return ap - bp;
      return a.created_at.localeCompare(b.created_at);
    });
    for (const t of sorted) next[t.status].push(t.id);
    setColumns(next);
  }, [tops, activeId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function findContainer(id: string): TaskStatus | undefined {
    if (id in columns) return id as TaskStatus;
    return (Object.keys(columns) as TaskStatus[]).find((k) =>
      columns[k].includes(id)
    );
  }

  function onDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string);
  }

  function onDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over) return;
    const activeC = findContainer(active.id as string);
    const overC = findContainer(over.id as string);
    if (!activeC || !overC || activeC === overC) return;

    setColumns((prev) => {
      const activeItems = prev[activeC];
      const overItems = prev[overC];
      const overIndex =
        (over.id as string) in prev
          ? overItems.length
          : overItems.indexOf(over.id as string);
      const insertAt = overIndex >= 0 ? overIndex : overItems.length;
      return {
        ...prev,
        [activeC]: activeItems.filter((id) => id !== active.id),
        [overC]: [
          ...overItems.slice(0, insertAt),
          active.id as string,
          ...overItems.slice(insertAt),
        ],
      };
    });
  }

  function persist(cols: Columns) {
    (Object.keys(cols) as TaskStatus[]).forEach((status) => {
      cols[status].forEach((id, index) => {
        const t = byId[id];
        if (!t) return;
        if (t.status !== status) {
          update(id, {
            status,
            position: index,
            completed_at:
              status === "done" ? new Date().toISOString() : null,
          });
        } else if (t.position !== index) {
          update(id, { position: index });
        }
      });
    });
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    setActiveId(null);
    if (!over) {
      persist(columns);
      return;
    }
    const activeC = findContainer(active.id as string);
    const overC = findContainer(over.id as string);
    if (activeC && overC && activeC === overC) {
      const items = columns[activeC];
      const oldIndex = items.indexOf(active.id as string);
      const newIndex =
        (over.id as string) in columns
          ? items.length - 1
          : items.indexOf(over.id as string);
      if (oldIndex !== newIndex && newIndex >= 0) {
        const moved = { ...columns, [activeC]: arrayMove(items, oldIndex, newIndex) };
        setColumns(moved);
        persist(moved);
        return;
      }
    }
    persist(columns);
  }

  const activeTask = activeId ? byId[activeId] : null;

  return (
    <div>
      <PageHeader
        title="Board"
        description="Drag tasks between columns to change their status."
      />

      {loading && !loaded ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {STATUSES.map((s) => (
            <Skeleton key={s} className="h-64 w-full" />
          ))}
        </div>
      ) : tops.length === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title="Nothing on the board"
          description="Add a task and it'll show up here, ready to drag across columns."
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
        >
          <div className="flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible">
            {STATUSES.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                label={STATUS_LABEL[status]}
                tasks={columns[status].map((id) => byId[id]).filter(Boolean)}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask ? <BoardCard task={activeTask} overlay /> : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
