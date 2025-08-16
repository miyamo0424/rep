import React from 'react';
import Button from './Button';

export default function ConfirmDialog({ title, message, onConfirm, onCancel }: { title?: string; message?: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="modal" style={{ position: 'fixed', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ minWidth: 300 }}>
        {title && <h3>{title}</h3>}
        <div style={{ marginTop: 8 }}>{message}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={onConfirm}>Delete</Button>
        </div>
      </div>
    </div>
  );
}
