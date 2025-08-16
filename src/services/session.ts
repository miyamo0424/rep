// セッション保存・XP付与サービス
import { Session, Set, ExerciseStats, XPEvent, LevelState, ExerciseType } from '../models/entities';
import { calcDailyXp, calcPrWeightXp, calcPrBodyXp, calcSessionBonus, applyXpAndLevelUp } from './xp';
import { detectPR, PRResult } from './pr';
import { updateStreak } from './streak';

export type AwardedXP = { type: string; xp: number; meta?: any };

export function saveSession(
  session: Session,
  sets: Set[],
  stats: Record<string, ExerciseStats>,
  levelState: LevelState,
  today: string,
  streak: number
): { awarded: AwardedXP[]; newStats: Record<string, ExerciseStats>; newLevelState: LevelState } {
  // セッション保存（DB操作は省略/MVP）
  let awarded: AwardedXP[] = [];
  let newStats = { ...stats };
  let newLevelState = { ...levelState };

  // デイリーXP
  const dailyXp = calcDailyXp(streak);
  awarded.push({ type: 'DAILY', xp: dailyXp });
  newLevelState = updateStreak(newLevelState, today);

  // PR検出
  sets.forEach(set => {
    const stat = newStats[set.exerciseId];
    if (!stat) return;
    let pr: PRResult | null = null;
    if (set.weightKg && stat.maxWeightKg !== undefined) {
      pr = detectPR('WEIGHT', set.weightKg, stat.maxWeightKg, 0, 0);
      if (pr?.exists) {
        const xp = calcPrWeightXp(pr.new, pr.old, 2.5); // Δw仮定
        awarded.push({ type: pr.type, xp, meta: pr });
        newStats[set.exerciseId] = { ...stat, maxWeightKg: pr.new, lastPrAt: today };
      }
    } else if (stat.maxReps !== undefined) {
      pr = detectPR('BODY', 0, 0, set.reps, stat.maxReps);
      if (pr?.exists) {
        const xp = calcPrBodyXp(pr.new, pr.old, 3); // Δr仮定
        awarded.push({ type: pr.type, xp, meta: pr });
        newStats[set.exerciseId] = { ...stat, maxReps: pr.new, lastPrAt: today };
      }
    }
  });

  // セッション完了ボーナス
  const totalMinutes = 20; // 仮
  const totalSets = sets.length;
  const sessionBonus = calcSessionBonus(totalMinutes, totalSets);
  if (sessionBonus > 0) awarded.push({ type: 'SESSION', xp: sessionBonus });

  // XP加算・レベルアップ
  const totalAwardedXp = awarded.reduce((sum, a) => sum + a.xp, 0);
  newLevelState = applyXpAndLevelUp(newLevelState, totalAwardedXp);

  return { awarded, newStats, newLevelState };
}
