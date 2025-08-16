import React, { useState } from 'react';
import { useStore } from '../state/store';
import Button from '../shared/Button';
import ExerciseCard from '../shared/ExerciseCard';
import ExerciseModal from '../shared/ExerciseModal';
import ConfirmDialog from '../shared/ConfirmDialog';
import PerformModal from '../shared/PerformModal';
import { useToast } from '../state/toastStore';
import LevelXpBar from '../shared/LevelXpBar';

export default function MainPage() {
  const exercises = useStore((s) => s.getExercises());
  const tags = useStore((s) => s.getTags()) || [];
  const [filterTagId, setFilterTagId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string | undefined>(undefined);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const addExercise = useStore((s) => s.addExercise);
  const saveSessionWithXp = useStore((s) => s.saveSessionWithXp);
  const updateExercise = useStore((s) => s.updateExercise);
  const deleteExercise = useStore((s) => s.deleteExercise);
  const toast = useToast((t) => t.show);
  const [showModal, setShowModal] = useState(false);
  const [performing, setPerforming] = useState<any | null>(null);

  return (
    <div className="container">
      <LevelXpBar />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 36, margin: 0, fontWeight: 900 }}>Exercises</h1>
        <Button onClick={() => setShowModal(true)}>Add</Button>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <select value={filterTagId || ''} onChange={(ev) => setFilterTagId(ev.target.value || null)}>
          <option value="">All tags</option>
          {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <div style={{ flex: 1 }} />
      </div>

      <div className="card-list">
        {exercises.filter((e) => !filterTagId || (e.tagIds || []).includes(filterTagId)).map((e) => (
          <ExerciseCard
            key={e.id}
            exercise={e}
            onDo={() => setPerforming(e)}
            onEdit={() => { setEditingId(e.id); setEditingName(e.name); setShowModal(true); }}
            onDelete={() => setConfirmDeleteId(e.id)}
          />
        ))}
      </div>
      {(showModal || editingId) && (
        <ExerciseModal
          onClose={() => { setShowModal(false); setEditingId(null); setEditingName(undefined); }}
          initialName={editingName}
          initialTags={editingId ? (useStore.getState().db.exercises?.find((ex) => ex.id === editingId)?.tagIds || []) : undefined}
          onSave={(name: string, tagIds?: string[]) => {
            if (editingId) {
              updateExercise(editingId, { name, tagIds: tagIds || [] });
            } else {
              addExercise(name, tagIds || []);
            }
            setShowModal(false);
            setEditingId(null);
            setEditingName(undefined);
          }}
        />
      )}
      {confirmDeleteId && (
        <ConfirmDialog
          title="Delete exercise"
          message="Are you sure you want to delete this exercise? This will remove associated sessions."
          onCancel={() => setConfirmDeleteId(null)}
          onConfirm={() => {
            if (confirmDeleteId) deleteExercise(confirmDeleteId);
            setConfirmDeleteId(null);
          }}
        />
      )}
      {performing && (
        <PerformModal
          exercise={performing}
          onClose={() => setPerforming(null)}
          onSave={(items) => {
            const res = saveSessionWithXp(
              new Date().toISOString().slice(0, 10),
              items.map((it) => ({ exerciseId: performing.id, weight: it.weight, reps: it.reps }))
            );
            toast(`+${res.xpGained} XP${res.leveledUp ? ' — Level Up!' : ''}`);
            setPerforming(null);
          }}
        />
      )}
    </div>
  );
}
