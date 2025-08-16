import React, { useState } from 'react';
import Button from './Button';
import { useStore } from '../state/store';

export default function ExerciseModal({ onClose, onSave, initialName, initialTags }: { onClose: () => void; onSave: (name: string, tagIds?: string[]) => void; initialName?: string; initialTags?: string[] }) {
  const [name, setName] = useState(initialName || '');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(initialTags || []);
  const [newTagName, setNewTagName] = useState('');
  const tags = useStore((s) => s.getTags()) || [];
  const addTag = useStore((s) => s.addTag);

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  const createAndSelect = () => {
    const n = newTagName.trim();
    if (!n) return;
    const t = addTag(n);
    setSelectedTagIds((prev) => [...prev, t.id]);
    setNewTagName('');
  };

  const valid = name.trim().length > 0;
  return (
    <div className="modal" style={{ position: 'fixed', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ minWidth: 320 }}>
        <h3>{initialName ? 'Edit Exercise' : 'Add Exercise'}</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="exercise-name" />

        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6, fontSize: 13, color: 'var(--muted)' }}>Tags</div>
          <div className="tag-list">
            {tags.map((t) => (
              <div key={t.id} className={"tag-chip" + (selectedTagIds.includes(t.id) ? ' selected' : '')} onClick={() => toggleTag(t.id)} role="button" aria-pressed={selectedTagIds.includes(t.id)}>
                <span>{t.name}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input value={newTagName} onChange={(e) => setNewTagName(e.target.value)} placeholder="New tag" />
            <Button variant="ghost" onClick={createAndSelect}>Add Tag</Button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Button onClick={() => onSave(name.trim(), selectedTagIds)} disabled={!valid}>Save</Button>
          <Button onClick={onClose} variant="ghost">Cancel</Button>
        </div>
      </div>
    </div>
  );
}
