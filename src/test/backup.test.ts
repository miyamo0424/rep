import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../state/store';

describe('backup import/export', () => {
  beforeEach(() => {
    // reset store by overwriting with initial DB
    const initial = useStore.getState().exportDB();
    useStore.getState().importDB(initial, 'overwrite');
  });

  it('exports and imports same shape', () => {
    const s = useStore.getState();
    s.addExercise('Bkup Ex');
    const json = s.exportDB();
    const res = s.importDB(json, 'overwrite');
    expect(res.success).toBe(true);
    expect(s.getExercises().some((e) => e.name === 'Bkup Ex')).toBe(true);
  });

  it('rejects malformed json', () => {
    const s = useStore.getState();
    const res = s.importDB('{ invalid json', 'overwrite');
    expect(res.success).toBe(false);
    expect(res.error).toBeDefined();
  });

  it('merge mode preserves both existing and parsed exercises', () => {
    const s = useStore.getState();
  // add one existing exercise
  s.addExercise('Existing');
    const exported = JSON.parse(s.exportDB());
    // create parsed snapshot that contains another exercise
    const parsed = { ...exported };
    parsed.exercises = parsed.exercises || [];
    parsed.exercises.push({ id: 'ex_new', name: 'Merged Ex', tagIds: [] });
    const res = s.importDB(JSON.stringify(parsed), 'merge');
    expect(res.success).toBe(true);
    const names = s.getExercises().map((e) => e.name);
    expect(names).toContain('Existing');
    expect(names).toContain('Merged Ex');
  });

  it('rejects import when version mismatches', () => {
    const s = useStore.getState();
    const exported = JSON.parse(s.exportDB());
    exported.__version = 999;
    const res = s.importDB(JSON.stringify(exported), 'overwrite');
    expect(res.success).toBe(false);
    expect(String(res.error)).toContain('version_mismatch');
  });
});
