import React, { useState } from "react";
import styles from "./ExerciseList.module.css";

type SetItem = { weight: number|string; reps: number|string };
type HistoryItem = { date: string; sets: SetItem[]; name?: string };

interface Props {
  history: HistoryItem[];
}

const Calendar: React.FC<Props> = ({ history }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const days: (number|null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= lastDate; d++) days.push(d);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");

  const openModal = (d: number|null) => {
    if (!d) return;
    setSelectedDate(`${year}-${(month+1).toString().padStart(2,'0')}-${d.toString().padStart(2,'0')}`);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setSelectedDate("");
  };

  // 選択日の履歴を抽出
  const dayHistory = history.filter(h => h.date === selectedDate);

  return (
    <div style={{ padding: 16 }}>
      <h2>{year}年{month + 1}月 カレンダー</h2>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th>
          </tr>
        </thead>
        <tbody>
          {[0,1,2,3,4,5].map(week => (
            <tr key={week}>
              {days.slice(week*7, week*7+7).map((d, idx) => (
                <td key={idx} style={{ border: '1px solid #ccc', height: 32, textAlign: 'center', background: d === today.getDate() ? '#e3f2fd' : undefined, cursor: d ? 'pointer' : 'default' }}
                  onClick={() => openModal(d)}>
                  {d || ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {modalOpen && (
        <div className={styles["exercise-modal-bg"]}>
          <div className={styles["exercise-modal"]} style={{ background: '#fdf6e3', color: '#222' }}>
            <h3 className={styles["exercise-modal-title"]}>{selectedDate} の記録</h3>
            {dayHistory.length === 0 && <div>記録なし</div>}
            {dayHistory.map((item, idx) => (
              <div key={idx} className={styles["exercise-modal-label"]}>
                <div>{item.name || '種目'}</div>
                {item.sets.map((set, sidx) => (
                  <div key={sidx} style={{ fontSize: 14, marginLeft: 8 }}>{set.weight}kg × {set.reps}回</div>
                ))}
              </div>
            ))}
            <button onClick={closeModal} className={styles["exercise-modal-cancel-btn"]} style={{ marginTop: 12 }}>閉じる</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
