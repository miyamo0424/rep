import React from 'react';
import Button from './Button';
import { useStore } from '../state/store';

export default function ExerciseCard({ exercise, onDo, onEdit, onDelete }: { exercise: any; onDo?: () => void; onEdit?: () => void; onDelete?: () => void }) {
  const tags = useStore((s) => s.getTags()) || [];
  const tagNames = (exercise.tagIds || []).map((id: string) => tags.find((t: any) => t.id === id)?.name).filter(Boolean);
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontWeight: 700 }}>{exercise.name}</div>
        <div style={{ marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tagNames.map((n: string) => (
            <span key={n} style={{ background: 'rgba(255,255,255,0.04)', padding: '4px 8px', borderRadius: 999, fontSize: 13 }}>{n}</span>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Button onClick={onDo}>Do</Button>
        <Button variant="ghost" onClick={onEdit}>Edit</Button>
        <Button variant="ghost" onClick={onDelete}>Delete</Button>
      </div>
    </div>
  );
}
