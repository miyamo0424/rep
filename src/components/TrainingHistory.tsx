import React, { useState } from "react";
import styles from "./TrainingHistory.module.css";

type HistoryItem = { date: string; sets: { weight: number|string; reps: number|string }[]; name?: string; tags?: string[] };
interface Props {
  history: HistoryItem[];
}


const TrainingHistory: React.FC<Props> = ({ history }) => {
  const [sort, setSort] = useState<'date'|'tag'>('date');
  const [filter, setFilter] = useState('all');

  // タグ一覧抽出
  const allTags = Array.from(new Set(history.flatMap(h => h.tags || [])));

  // フィルタ・ソート適用
  let filtered = history;
  if (filter !== 'all') {
    filtered = filtered.filter(h => (h.tags || []).includes(filter));
  }
  if (sort === 'date') {
    filtered = filtered.slice().sort((a, b) => b.date.localeCompare(a.date));
  }
  // tag順はタグ名昇順
  if (sort === 'tag') {
    filtered = filtered.slice().sort((a, b) => {
      const at = (a.tags && a.tags[0]) || '';
      const bt = (b.tags && b.tags[0]) || '';
      return at.localeCompare(bt);
    });
  }

  // 日付ごとにまとめる
  const grouped = filtered.reduce((acc: {[date: string]: HistoryItem[]}, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {});
  const dateList = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className={styles["training-history"]}>
      <h2 className={styles["training-history-title"]}>トレーニング履歴</h2>
      <div className={styles["history-filter-bar"]}>
        <select className={styles["history-filter-select"]} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">すべてのタグ</option>
          {allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
        </select>
        <select className={styles["history-sort-select"]} value={sort} onChange={e => setSort(e.target.value as any)}>
          <option value="date">日付順</option>
          <option value="tag">タグ別</option>
        </select>
      </div>
      <div className={styles["history-card-list"]}>
        {dateList.length === 0 && (
          <span className={styles["history-badge"]}><span role="img" aria-label="no">🗒️</span> 記録なし</span>
        )}
        {dateList.map(date => (
          <div key={date} className={styles["history-card"]}>
            <div className={styles["history-card-header"]}>
              <span className={styles["h-600"]}>{date.replace(/(\d{4})-(\d{2})-(\d{2})/, "$1-$2-$3")}</span>
              <span className={styles["history-card-volume"]}>
                {(() => {
                  // 合計ボリューム計算
                  const vol = grouped[date].reduce((sum, item) => sum + item.sets.reduce((s, set) => s + (Number(set.weight)||0)*(Number(set.reps)||0), 0), 0);
                  return vol > 0 ? `${vol}kg` : '';
                })()}
              </span>
            </div>
            <ul className={styles["history-ex-list"]}>
              {grouped[date].map((item, idx) => (
                <li key={idx} className={styles["history-ex-row"]}>
                  {/* アイコン不要のため削除 */}
                  <span className={styles["history-ex-name"] + ' ' + styles["h-600"]}>{item.name}</span>
                  <span className={styles["history-set-list"]}>
                    {item.sets.map((set, sidx) => (
                      <span key={sidx}>
                        <span className={styles["history-set-weight"] + ' ' + styles["h-700"]}>{set.weight}kg</span>
                        <span>×</span>
                        <span className={styles["history-set-reps"] + ' ' + styles["h-700"]}>{set.reps}回</span>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrainingHistory;
