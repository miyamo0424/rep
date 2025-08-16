import React, { useState } from 'react';
import Button from './Button';

export default function PerformModal({ onClose, onSave, exercise }: { onClose: ()=>void; onSave: (items: { weight:number; reps:number; note?:string}[])=>void; exercise:any }) {
  const [rows, setRows] = useState([{ weight: '', reps: '', note: '' }]);
  const addRow = () => setRows([...rows, { weight: '', reps: '', note: '' }]);
  const update = (i:number, field:string, value:string) => {
    const next = rows.slice(); next[i] = { ...next[i], [field]: value }; setRows(next);
  };
  const valid = rows.some(r=> Number(r.weight) > 0 && Number(r.reps) > 0);
  return (
    <div className="modal" style={{ position:'fixed', left:0,right:0,top:0,bottom:0,display:'flex',alignItems:'center',justifyContent:'center' }}>
      <div className="card" style={{ minWidth:360 }}>
        <h3>Perform: {exercise.name}</h3>
        {rows.map((r, i)=> (
          <div key={i} style={{ display:'flex', gap:8, marginBottom:8 }}>
            <input placeholder="weight" value={r.weight} onChange={(e)=>update(i,'weight',e.target.value)} inputMode="numeric" />
            <input placeholder="reps" value={r.reps} onChange={(e)=>update(i,'reps',e.target.value)} inputMode="numeric" />
            <input placeholder="note" value={r.note} onChange={(e)=>update(i,'note',e.target.value)} />
          </div>
        ))}
        <div style={{ display:'flex', gap:8 }}>
          <Button onClick={addRow}>Add set</Button>
          <Button onClick={()=>{
            const items = rows.map(r=> ({ weight: Number(r.weight||0), reps: Number(r.reps||0), note: r.note }));
            onSave(items);
          }} disabled={!valid}>Save</Button>
          <Button onClick={onClose} variant="ghost">Cancel</Button>
        </div>
      </div>
    </div>
  );
}
