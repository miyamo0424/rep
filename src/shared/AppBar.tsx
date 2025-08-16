import React, { useState } from 'react';
import { useStore } from '../state/store';
import { useToast } from '../state/toastStore';

export default function AppBar({ children }: { children?: React.ReactNode }) {
  const exportDB = useStore((s) => s.exportDB);
  const importDB = useStore((s) => s.importDB);
  const show = useToast((s) => s.show);
  const level = useStore((s) => s.db.user.level);
  const [mode, setMode] = useState<'overwrite' | 'merge'>('overwrite');

  const handleExport = () => {
    const json = exportDB();
    if (!json) return show('Export failed');
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rep-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    show('Export started');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importDB(text, mode);
    if (!res.success) show('Import failed: ' + (res.error || 'unknown'));
    else show('Import successful');
    e.currentTarget.value = '';
  };

  return (
    <header className="app-bar">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ fontWeight: 700 }}>rep</div>
        <div className="level-chip" aria-hidden>
          {`LV ${level}`}
        </div>
        <button onClick={handleExport} aria-label="export-db">Export</button>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <input aria-label="import-db" type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
          <button>Import</button>
        </label>
        <select aria-label="import-mode" value={mode} onChange={(ev) => setMode(ev.target.value as any)}>
          <option value="overwrite">overwrite</option>
          <option value="merge">merge</option>
        </select>
      </div>
      <div>{children}</div>
    </header>
  );
}
