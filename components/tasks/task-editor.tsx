"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/field";
import { TagPicker } from "./tag-picker";
import { useTaskStore } from "@/lib/store/tasks";
import {
  PRIORITIES,
  STATUSES,
  PRIORITY_LABEL,
  STATUS_LABEL,
  type Priority,
  type TaskStatus,
  type Tag,
  type TaskWithTags,
} from "@/lib/types";
import { toast } from "@/lib/store/toast";
import { Plus, Trash2 } from "lucide-react";
import { tempId } from "@/lib/utils";

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm");
}
function fromLocalInput(v: string) {
  return v ? new Date(v).toISOString() : null;
}

interface DraftSubtask {
  key: string;
  id?: string;
  title: string;
  done: boolean;
}

export function TaskEditor({
  task,
  subtasks = [],
  defaultDue = null,
  onClose,
}: {
  task?: TaskWithTags | null;
  subtasks?: TaskWithTags[];
  defaultDue?: string | null;
  onClose: () => void;
}) {
  const isEdit = !!task;
  const add = useTaskStore((s) => s.add);
  const update = useTaskStore((s) => s.update);
  const remove = useTaskStore((s) => s.remove);
  const attachTag = useTaskStore((s) => s.attachTag);
  const detachTag = useTaskStore((s) => s.detachTag);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [due, setDue] = useState(toLocalInput(task?.due_date ?? defaultDue));
  const [tags, setTags] = useState<Tag[]>(task?.tags ?? []);
  const [draftSubs, setDraftSubs] = useState<DraftSubtask[]>(
    subtasks.map((s) => ({
      key: s.id,
      id: s.id,
      title: s.title,
      done: s.status === "done",
    }))
  );
  const [newSub, setNewSub] = useState("");
  const [saving, setSaving] = useState(false);

  function addDraftSub() {
    const t = newSub.trim();
    if (!t) return;
    setDraftSubs((d) => [...d, { key: tempId(), title: t, done: false }]);
    setNewSub("");
  }

  async function save() {
    if (!title.trim()) {
      toast.error("Give the task a title", "A title is required to save.");
      return;
    }
    setSaving(true);
    const due_date = fromLocalInput(due);
    try {
      if (!isEdit) {
        const parent = await add({
          title: title.trim(),
          description: description.trim() || null,
          priority,
          status,
          due_date,
        });
        if (!parent) return;
        for (const t of tags) await attachTag(parent.id, t);
        for (const s of draftSubs)
          if (s.title.trim())
            await add({
              title: s.title.trim(),
              parent_task_id: parent.id,
              status: s.done ? "done" : "todo",
            });
        toast.success("Task added");
      } else {
        await update(task!.id, {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          status,
          due_date,
          completed_at:
            status === "done"
              ? task!.completed_at ?? new Date().toISOString()
              : null,
        });
        const before = new Set(task!.tags.map((t) => t.id));
        const after = new Set(tags.map((t) => t.id));
        for (const t of tags) if (!before.has(t.id)) await attachTag(task!.id, t);
        for (const t of task!.tags)
          if (!after.has(t.id)) await detachTag(task!.id, t.id);

        const keptIds = new Set(
          draftSubs.filter((s) => s.id).map((s) => s.id)
        );
        for (const s of subtasks) if (!keptIds.has(s.id)) await remove(s.id);
        for (const s of draftSubs) {
          if (s.id) {
            const orig = subtasks.find((x) => x.id === s.id);
            if (
              orig &&
              (orig.title !== s.title || (orig.status === "done") !== s.done)
            ) {
              await update(s.id, {
                title: s.title.trim(),
                status: s.done ? "done" : "todo",
                completed_at: s.done ? new Date().toISOString() : null,
              });
            }
          } else if (s.title.trim()) {
            await add({
              title: s.title.trim(),
              parent_task_id: task!.id,
              status: s.done ? "done" : "todo",
            });
          }
        }
        toast.success("Task updated");
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit task" : "New task"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {isEdit ? "Save changes" : "Add task"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <Label htmlFor="t-title">Title</Label>
          <Input
            id="t-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs doing?"
            autoFocus
          />
        </div>

        <div>
          <Label htmlFor="t-desc">Notes</Label>
          <Textarea
            id="t-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add any details…"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="t-priority">Priority</Label>
            <Select
              id="t-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="t-status">Status</Label>
            <Select
              id="t-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="t-due">Due</Label>
          <Input
            id="t-due"
            type="datetime-local"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>

        <div>
          <Label>Tags</Label>
          <TagPicker value={tags} onChange={setTags} />
        </div>

        <div>
          <Label>Subtasks</Label>
          <div className="space-y-1.5">
            {draftSubs.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={s.done}
                  onChange={(e) =>
                    setDraftSubs((d) =>
                      d.map((x, j) =>
                        j === i ? { ...x, done: e.target.checked } : x
                      )
                    )
                  }
                  className="h-4 w-4 shrink-0 accent-evergreen"
                  aria-label="Toggle subtask done"
                />
                <input
                  value={s.title}
                  onChange={(e) =>
                    setDraftSubs((d) =>
                      d.map((x, j) =>
                        j === i ? { ...x, title: e.target.value } : x
                      )
                    )
                  }
                  className="h-8 flex-1 rounded border border-sage bg-surface px-2 text-sm text-ink focus:border-evergreen focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraftSubs((d) => d.filter((_, j) => j !== i))
                  }
                  className="rounded p-1 text-muted hover:text-danger"
                  aria-label="Remove subtask"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <Input
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDraftSub();
                  }
                }}
                placeholder="Add a subtask…"
                className="h-8"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addDraftSub}
              >
                <Plus size={15} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
