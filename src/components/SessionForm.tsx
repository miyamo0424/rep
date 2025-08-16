

import React, { useState } from "react";
import TrainingHistory from "./TrainingHistory";
import styles from "./SessionForm.module.css";

interface Exercise {
  id: string;
  name: string;
  tags?: string[];
}
interface Props {
  exercises: Exercise[];
  history: Array<{ date: string; sets: { weight: number|string; reps: number|string }[]; name?: string; id: string }>;
}

const SessionForm: React.FC<Props> = ({ exercises, history }) => {
  const [tab, setTab] = useState<'summary'|'history'>('summary');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('max');

  // 種目ごとにMAX重量・直近セットを算出
  // 種目ごとにMAX重量・直近セット・タグを算出
  let summaries = exercises.map(ex => {
    const exHistory = history.filter(h => h.id === ex.id);
    let maxWeight = 0;
    exHistory.forEach(h => {
      h.sets.forEach(s => {
        const w = Number(s.weight) || 0;
        if (w > maxWeight) maxWeight = w;
      });
    });
    const latest = exHistory[0];
    return { name: ex.name, maxWeight, latest, tags: ex.tags || [] };
  });

  // フィルタ
  if (filter !== 'all') {
    summaries = summaries.filter(s => s.tags && s.tags.includes(filter));
  }
  // ソート
  if (sort === 'max') {
    summaries = summaries.slice().sort((a, b) => b.maxWeight - a.maxWeight);
  } else if (sort === 'latest') {
    summaries = summaries.slice().sort((a, b) => {
      const aDate = a.latest?.date || '';
      const bDate = b.latest?.date || '';
      return bDate.localeCompare(aDate);
    });
  }

  return (
    <div className={styles["session-form"]}>
      <h2 className={styles["session-form-title"]}>トレーニング記録</h2>
      <div className={styles["session-tab-bar"]}>
        <button
          className={styles["session-tab"] + (tab === 'summary' ? ' ' + styles["selected"] : '')}
          onClick={() => setTab('summary')}
        >MAX/直近セット</button>
        <button
          className={styles["session-tab"] + (tab === 'history' ? ' ' + styles["selected"] : '')}
          onClick={() => setTab('history')}
        >履歴</button>
      </div>
      {tab === 'summary' && (
        <>
          <div className={styles["session-filter-bar"]}>
            <select className={styles["session-filter-select"]} value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">すべての部位</option>
              {/* タグ一覧を自動生成する場合はexercisesからユニークなタグを抽出 */}
              {[...new Set(exercises.flatMap(ex => ex.tags || []))].map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
            <select className={styles["session-sort-select"]} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="max">MAX重量順</option>
              <option value="latest">直近セット日付順</option>
            </select>
          </div>
          <div className={styles["session-card-list"]}>
            {summaries.length === 0 && (
              <span className={styles["session-badge"]}><span role="img" aria-label="no">🗒️</span> 記録なし</span>
            )}
            {summaries.map(({ name, maxWeight, latest }) => (
              <div key={name} className={styles["session-card"]}>
                <div className={styles["session-card-header"]}>{name}</div>
                <div className={styles["session-card-label"]}>MAX重量</div>
                <div className={styles["session-card-max"]}>{maxWeight}kg</div>
                <div className={styles["session-card-label"]}>直近セット</div>
                {latest && Array.isArray(latest.sets) && latest.sets.length > 0 ? (
                  <div className={styles["session-card-latest"]}>
                    {latest.sets.map((set, sidx) => (
                      <span key={sidx}>{set.weight}kg × {set.reps}回 </span>
                    ))}
                  </div>
                ) : (
                  <span className={styles["session-badge"]}><span role="img" aria-label="no">🗒️</span> 記録なし</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {tab === 'history' && (
        <TrainingHistory history={history} />
      )}
    </div>
  );
};

export default SessionForm;
