import { create } from 'zustand';

type ToastItem = { id: string; message: string };

type ToastState = {
  toasts: ToastItem[];
  show: (message: string) => void;
  remove: (id: string) => void;
};

function genId(prefix = 't_') {
  return prefix + Math.random().toString(36).slice(2, 9);
}

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  show: (message: string) => {
    const id = genId();
    set((s) => ({ toasts: [...s.toasts, { id, message }] }));
    // auto remove
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500);
  },
  remove: (id: string) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
