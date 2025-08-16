import React from 'react';
import { useToast } from '../state/toastStore';

export default function ToastContainer() {
  const toasts = useToast((s) => s.toasts);
  const remove = useToast((s) => s.remove);
  return (
    <div style={{ position: 'fixed', right: 16, bottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map((t) => (
        <div key={t.id} className="card" style={{ minWidth: 200 }} onClick={() => remove(t.id)}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
