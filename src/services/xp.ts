// XP・レベル計算ロジック
import { LevelState, XPEventType } from '../models/entities';

export function calcDailyXp(streak: number): number {
  // XP_daily = 20 × (1 + min(0.1 × floor(streak/7), 0.5))
  const bonus = Math.min(0.1 * Math.floor(streak / 7), 0.5);
  return Math.floor(20 * (1 + bonus));
}

export function calcPrWeightXp(newMax: number, oldMax: number, increment: number): number {
  // XP_pr_weight = 30 + 10 × floor((newMax - oldMax) / Δw)
  const delta = newMax - oldMax;
  const steps = Math.floor(delta / increment);
  return 30 + 10 * steps;
}

export function calcPrBodyXp(newReps: number, oldReps: number, increment: number): number {
  // XP_pr_body = 25 + 5 × floor((newReps - oldReps) / Δr)
  const delta = newReps - oldReps;
  const steps = Math.floor(delta / increment);
  return 25 + 5 * steps;
}

export function calcSessionBonus(totalMinutes: number, totalSets: number): number {
  // 20分以上 or セット数8以上で+10XP
  if (totalMinutes >= 20 || totalSets >= 8) return 10;
  return 0;
}

export function xpToReachLevel(level: number): number {
  // XP_to_reach_level(L) = 100 + 50 × L × (L - 1)
  return 100 + 50 * level * (level - 1);
}

export function applyXpAndLevelUp(state: LevelState, awardedXp: number): LevelState {
  let { level, currentXp, totalXp } = state;
  currentXp += awardedXp;
  totalXp += awardedXp;
  while (currentXp >= xpToReachLevel(level + 1)) {
    currentXp -= xpToReachLevel(level + 1);
    level += 1;
    // unlockRewards(level); // 報酬解放はUI側で
  }
  return { ...state, level, currentXp, totalXp };
}
