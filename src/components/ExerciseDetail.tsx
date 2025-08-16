import React from "react";
import { Exercise, ExerciseStats } from "../models/entities";

interface Props {
  exercise: Exercise;
  stats?: ExerciseStats;
}

const ExerciseDetail: React.FC<Props> = ({ exercise, stats }) => {
  return (
    <div className="exercise-detail">
      <h2>{exercise.name} 詳細</h2>
      <p>カテゴリ: {exercise.muscleGroup}</p>
      <p>タイプ: {exercise.type === 'WEIGHT' ? 'ウエイト' : '自重'}</p>
      {stats && (
        <>
          <p>Max重量: {stats.maxWeightKg ?? '-'}kg</p>
          <p>Max回数: {stats.maxReps ?? '-'}回</p>
          <p>前回PR日: {stats.lastPrAt ?? '-'}</p>
        </>
      )}
      {/* 1RM推定やグラフは後で追加 */}
    </div>
  );
};

export default ExerciseDetail;
