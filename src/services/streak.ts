// ストリーク判定・管理サービス
import { LevelState } from '../models/entities';

export function calcStreakBonus(streak: number): number {
  // 7日ごとに+10%、最大+50%
  return Math.min(0.1 * Math.floor(streak / 7), 0.5);
}

export function updateStreak(state: LevelState, today: string): LevelState {
  // today: 'YYYY-MM-DD'
  const lastDate = state.lastCheckInAt?.slice(0, 10);
  if (lastDate === today) return state; // すでに記録済み
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let streakDays = state.streakDays;
  if (lastDate === yesterday) {
    streakDays += 1;
  } else {
    streakDays = 1;
  }
  return { ...state, streakDays, lastCheckInAt: today };
}
