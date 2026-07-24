"use client";

import { useConfirmStore } from "@/lib/store/confirm";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

/** Renders the currently-requested confirm dialog. Mount once in the app shell. */
export function ConfirmHost() {
  const { current, resolve } = useConfirmStore();

  return (
    <Modal
      open={!!current}
      onClose={() => resolve(false)}
      title={current?.title}
      description={current?.description}
      footer={
        <>
          <Button variant="secondary" onClick={() => resolve(false)}>
            {current?.cancelLabel ?? "Cancel"}
          </Button>
          <Button
            variant={current?.danger ? "danger" : "primary"}
            onClick={() => resolve(true)}
            autoFocus
          >
            {current?.confirmLabel ?? "Confirm"}
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted">
        {current?.danger
          ? "This can't be undone."
          : "Please confirm you'd like to continue."}
      </p>
    </Modal>
  );
}
