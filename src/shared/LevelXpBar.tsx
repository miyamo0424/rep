import { useStore } from '../state/store';
import { requiredXp } from '../lib/xp';

export default function LevelXpBar() {
  const user = useStore((s) => s.db.user);
  const nextReq = requiredXp(user.level + 1);
  const pct = Math.min(100, Math.round((user.xp / nextReq) * 100));

  return (
    <div className="level-xp container">
      <div className="level-row">
        <div className="level-badge">{`LV ${user.level}`}</div>
        <div style={{ flex: 1 }}>
          <div className="xp-stats">{`${user.xp} / ${nextReq} XP`}</div>
          <div style={{ marginTop: 6 }}>
            <div className="xp-bar">
              <div className="xp-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
