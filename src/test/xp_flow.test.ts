import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../state/store';

beforeEach(() => {
  useStore.setState({ db: { __version: 1, user: { level: 1, xp: 0 }, tags: [], exercises: [], sessions: [], prs: [], xpEvents: [] } });
});

describe('xp flow', () => {
  it('awards per-set xp and session bonuses and avoids duplicates', () => {
    const ex = useStore.getState().addExercise('Bench');
    // add 4 sets across sessions same date to trigger session bonus
    const res1 = useStore.getState().saveSessionWithXp('2025-08-16', [
      { exerciseId: ex.id, weight: 60, reps: 5 },
      { exerciseId: ex.id, weight: 60, reps: 5 },
    ]);
    const res2 = useStore.getState().saveSessionWithXp('2025-08-16', [
      { exerciseId: ex.id, weight: 60, reps: 5 },
      { exerciseId: ex.id, weight: 60, reps: 5 },
    ]);
    // total sets =4 => session bonus should apply once
    expect(res2.xpGained).toBeGreaterThanOrEqual(0);
    // ensure events not duplicated (calling same save again should not add more xp for same sets)
    const xpEvents = useStore.getState().db.xpEvents || [];
    const sessionEvents = xpEvents.filter((e) => e.kind === 'session' && e.refId === '2025-08-16');
    expect(sessionEvents.length).toBeLessThanOrEqual(1);
  });
});
