import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../state/store';

describe('store basics', () => {
  beforeEach(() => {
    // reset store by setting db to initial minimal state
    useStore.setState({ db: { __version: 1, user: { level: 1, xp: 0 }, tags: [], exercises: [], sessions: [], prs: [], xpEvents: [] } });
  });
  it('adds exercise', () => {
    const ex = useStore.getState().addExercise('Squat', []);
    const list = useStore.getState().getExercises();
    expect(list.find((e) => e.id === ex.id)).toBeTruthy();
  });
  it('adds session and sets ids', () => {
    const session = useStore.getState().addSessionWithSets('2025-08-16', [
      { exerciseId: 'ex_1', weight: 60, reps: 10 },
    ]);
    expect(session.items[0].id).toBeTruthy();
    const sessions = useStore.getState().db.sessions || [];
    expect(sessions.find((s) => s.id === session.id)).toBeTruthy();
  });
  it('append xp event prevents duplicates', () => {
    const e = { id: 'xp1', kind: 'set', refId: 'set_1', amount: 5 };
    const ok1 = useStore.getState().appendXpEvent(e as any);
    const ok2 = useStore.getState().appendXpEvent(e as any);
    expect(ok1).toBe(true);
    expect(ok2).toBe(false);
  });
});
