import React, { useState } from 'react';
import { useStore } from '../state/store';

export default function RecordsPage() {
  const exercises = useStore((s) => s.getExercises());
  const tags = useStore((s) => s.getTags()) || [];
  const [filterTagId, setFilterTagId] = useState<string | null>(null);
  const [tab, setTab] = useState<'max'|'history'>('max');

  return (
    <div className="container">
      <h2>Records</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setTab('max')} className="touch-target">MAX/直近</button>
          <button onClick={() => setTab('history')} className="touch-target">履歴</button>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <select value={filterTagId || ''} onChange={(ev) => setFilterTagId(ev.target.value || null)}>
            <option value="">All tags</option>
            {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>
      {tab === 'max' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {exercises.filter((e)=> !filterTagId || (e.tagIds||[]).includes(filterTagId)).map((e) => {
            const max = useStore.getState().maxPerExercise(e.id);
            const recent = useStore.getState().recentPerExercise(e.id);
            return (
              <div key={e.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{e.name}</div>
                    <div className="text-muted text-sm">MAX: {max?.weight ?? '-'} {max?.date ? `(${max.date})` : ''}</div>
                  </div>
                  <div className="text-sm">直近: {recent ? `${recent.weight} x${recent.reps} (${recent.date})` : '-'}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {tab === 'history' && (
        <div>
                {Object.entries(useStore.getState().sessionsByDate()).sort((a,b)=>b[0].localeCompare(a[0])).map(([date, sessions]) => (
            <div key={date} className="card" style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: 700 }}>{date}</div>
              <div style={{ marginTop: 8 }}>
                {sessions.map((s)=> (
                  <div key={s.id} style={{ marginBottom: 6 }}>
                    {s.items.filter(it => {
                      if (!filterTagId) return true;
                      const ex = useStore.getState().db.exercises?.find((x) => x.id === it.exerciseId);
                      return ex?.tagIds?.includes(filterTagId);
                    }).map(it=> `${it.weight}x${it.reps}`).join(', ')}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
