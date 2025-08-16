// PR検出・更新サービス
import { ExerciseStats, ExerciseType } from '../models/entities';

export type PRResult = {
  exists: boolean;
  type: 'PR_WEIGHT' | 'PR_BODY';
  delta: number;
  old: number;
  new: number;
};

export function detectPR(
  type: ExerciseType,
  newMaxWeight: number,
  oldMaxWeight: number,
  newMaxReps: number,
  oldMaxReps: number
): PRResult | null {
  if (type === 'WEIGHT') {
    if (newMaxWeight > oldMaxWeight) {
      return {
        exists: true,
        type: 'PR_WEIGHT',
        delta: newMaxWeight - oldMaxWeight,
        old: oldMaxWeight,
        new: newMaxWeight,
      };
    }
  } else {
    if (newMaxReps > oldMaxReps) {
      return {
        exists: true,
        type: 'PR_BODY',
        delta: newMaxReps - oldMaxReps,
        old: oldMaxReps,
        new: newMaxReps,
      };
    }
  }
  return null;
}
