"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { useGoalsStore } from "@/lib/store/goals";
import type { Goal } from "@/lib/types";
import { toast } from "@/lib/store/toast";

export function GoalEditor({
  goal,
  onClose,
}: {
  goal?: Goal | null;
  onClose: () => void;
}) {
  const isEdit = !!goal;
  const add = useGoalsStore((s) => s.add);
  const update = useGoalsStore((s) => s.update);

  const [title, setTitle] = useState(goal?.title ?? "");
  const [target, setTarget] = useState(
    goal?.target_value != null ? String(goal.target_value) : ""
  );
  const [current, setCurrent] = useState(String(goal?.current_value ?? 0));
  const [unit, setUnit] = useState(goal?.unit ?? "");
  const [due, setDue] = useState(goal?.due_date ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!title.trim()) {
      toast.error("Give the goal a title");
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      target_value: target ? Number(target) : null,
      current_value: current ? Number(current) : 0,
      unit: unit.trim() || null,
      due_date: due || null,
    };
    if (isEdit) await update(goal!.id, payload);
    else await add(payload);
    setSaving(false);
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit goal" : "New goal"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {isEdit ? "Save changes" : "Add goal"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <Label htmlFor="g-title">Title</Label>
          <Input
            id="g-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Read 12 books"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="g-current">Current</Label>
            <Input
              id="g-current"
              type="number"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="g-target">Target</Label>
            <Input
              id="g-target"
              type="number"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="12"
            />
          </div>
          <div>
            <Label htmlFor="g-unit">Unit</Label>
            <Input
              id="g-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="books"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="g-due">Target date (optional)</Label>
          <Input
            id="g-due"
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
