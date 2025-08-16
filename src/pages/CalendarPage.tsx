import React, { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useStore } from '../state/store';

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const sessions = useStore((s) => s.db.sessions || []);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    for (const s of sessions) {
      map[s.date] = map[s.date] || [];
      map[s.date].push(s);
    }
    return map;
  }, [sessions]);

  const iso = date.toISOString().slice(0, 10);
  const todays = sessionsByDate[iso] || [];

  return (
    <div className="container">
      <h2>Calendar</h2>
      <Calendar
        onChange={(d: any) => setDate(d)}
        value={date}
        tileContent={({ date: dt }) => {
          const dIso = dt.toISOString().slice(0, 10);
          const has = (sessionsByDate[dIso] || []).length > 0;
          return has ? <div style={{ textAlign: 'center', color: 'var(--color-primary)' }}>•</div> : null;
        }}
      />

      <div style={{ marginTop: 16 }}>
        <h3>Sessions on {iso}</h3>
        {todays.length === 0 && <div className="card">No sessions</div>}
        {todays.map((s) => (
          <div key={s.id} className="card" style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 700 }}>{s.id}</div>
            <div>{s.items.map((it: any) => `${it.weight} x ${it.reps}`).join(', ')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
