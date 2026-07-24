import { create } from "zustand";

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmState {
  current: (ConfirmOptions & { resolve: (v: boolean) => void }) | null;
  open: (o: ConfirmOptions) => Promise<boolean>;
  resolve: (v: boolean) => void;
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  current: null,
  open: (o) =>
    new Promise<boolean>((resolve) => {
      set({ current: { ...o, resolve } });
    }),
  resolve: (v) => {
    get().current?.resolve(v);
    set({ current: null });
  },
}));

/** Await a yes/no confirmation from anywhere in client code. */
export function confirmDialog(options: ConfirmOptions) {
  return useConfirmStore.getState().open(options);
}
