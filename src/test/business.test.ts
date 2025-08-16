import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../state/store';

beforeEach(() => {
  useStore.setState({ db: { __version: 1, user: { level: 1, xp: 0 }, tags: [], exercises: [], sessions: [], prs: [], xpEvents: [] } });
});

describe('business logic', () => {
  it('estimate1RM epley', () => {
    expect(useStore.getState().estimate1RM(100, 5)).toBe(Math.round(100 * (1 + 5 / 30)));
  });
  it('isNewWeightPR and recordPersonalRecord', () => {
    const ex = useStore.getState().addExercise('Bench');
    expect(useStore.getState().isNewWeightPR(ex.id, 80)).toBe(true);
    useStore.getState().recordPersonalRecord({ id: 'pr1', exerciseId: ex.id, weight: 80, kind: 'weight' });
    expect(useStore.getState().isNewWeightPR(ex.id, 80)).toBe(false);
    expect(useStore.getState().isNewWeightPR(ex.id, 90)).toBe(true);
  });
  it('max and recent selectors', () => {
    const ex = useStore.getState().addExercise('DL');
    useStore.getState().addSessionWithSets('2025-08-10', [{ exerciseId: ex.id, weight: 140, reps: 3 }]);
    useStore.getState().addSessionWithSets('2025-08-12', [{ exerciseId: ex.id, weight: 150, reps: 2 }]);
    const max = useStore.getState().maxPerExercise(ex.id);
    expect(max?.weight).toBe(150);
    const recent = useStore.getState().recentPerExercise(ex.id);
    expect(recent?.weight).toBe(150);
  });
  it('streak calculation', () => {
    const ex = useStore.getState().addExercise('Run');
    useStore.getState().addSessionWithSets('2025-08-10', [{ exerciseId: ex.id, weight: 0, reps: 1 }]);
    useStore.getState().addSessionWithSets('2025-08-11', [{ exerciseId: ex.id, weight: 0, reps: 1 }]);
    useStore.getState().addSessionWithSets('2025-08-13', [{ exerciseId: ex.id, weight: 0, reps: 1 }]);
    expect(useStore.getState().streakDays('2025-08-13')).toBe(1);
    expect(useStore.getState().streakDays('2025-08-11')).toBe(2);
  });
});
