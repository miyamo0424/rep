import React from "react";

interface Props {
  level: number;
  exp: number;
  nextExp: number;
}

const RPGStatus: React.FC<Props> = ({ level, exp, nextExp }) => {
  return (
    <div className="rpg-status">
      <h2>キャラクター情報</h2>
      <p>レベル: {level}</p>
      <p>経験値: {exp} / {nextExp}</p>
      <div style={{ width: "100%", background: "#eee", height: 10 }}>
        <div style={{ width: `${(exp / nextExp) * 100}%`, background: "#4caf50", height: 10 }} />
      </div>
    </div>
  );
};

export default RPGStatus;
