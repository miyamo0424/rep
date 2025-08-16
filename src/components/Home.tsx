import React from "react";
import { LevelState, XPEvent, ExerciseStats } from "../models/entities";

interface HomeProps {
  levelState: LevelState;
  streak: number;
  nextXp: number;
  recentPr?: XPEvent;
  stats?: ExerciseStats[];
}

const Home: React.FC<HomeProps> = ({ levelState, streak, nextXp, recentPr, stats }) => {
  return (
    <div className="home">
      <h1>筋トレRPG「Lep」</h1>
      <div>
        <span role="img" aria-label="炎" style={{ fontSize: 32 }}>🔥</span>
        <span>ストリーク: {streak}日</span>
      </div>
  {/* キャラクター情報はRPGStatusで表示するためここでは省略 */}
      {recentPr && (
        <div style={{ marginTop: 20 }}>
          <h2>直近PR</h2>
          <span role="img" aria-label="花火" style={{ fontSize: 32 }}>🎉</span>
          <p>{recentPr.type === 'PR_WEIGHT' ? 'Max重量更新！' : 'Max回数更新！'} +{recentPr.value}XP</p>
        </div>
      )}
    </div>
  );
};

export default Home;
