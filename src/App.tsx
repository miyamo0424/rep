import React, { useState } from "react";
import { Exercise } from "./models/entities";
import Home from "./components/Home";
import Calendar from "./components/Calendar";
import SessionForm from "./components/SessionForm";
import TrainingHistory from "./components/TrainingHistory";
import ExerciseList from "./components/ExerciseList";
import AddExerciseForm from "./components/AddExerciseForm";
import RPGStatus from "./components/RPGStatus";
import "./App.css";

function getNextExp(level: number): number {
  return 100 + level * 50;
}

const App: React.FC = () => {
  const [page, setPage] = useState<'home' | 'record' | 'detail'>('home');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  // ...既存のuseStateやロジック...
  const [level, setLevel] = useState<number>(1);
  const [exp, setExp] = useState<number>(0);
  const [exercises, setExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('exercises');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        userId: 'u1',
        name: 'ベンチプレス',
        type: 'WEIGHT',
        createdAt: '2025-08-01T00:00:00Z'
      },
      {
        id: '2',
        userId: 'u1',
        name: 'スクワット',
        type: 'WEIGHT',
        createdAt: '2025-08-01T00:00:00Z'
      }
    ];
  });
  const [history, setHistory] = useState<Array<{ date: string; sets: { weight: number|string; reps: number|string }[]; name?: string } & Exercise>>(() => {
    const saved = localStorage.getItem('history');
    if (saved) return JSON.parse(saved);
    return [];
  });
  // 永続化: exercises, history
  React.useEffect(() => {
    localStorage.setItem('exercises', JSON.stringify(exercises));
  }, [exercises]);
  React.useEffect(() => {
    localStorage.setItem('history', JSON.stringify(history));
  }, [history]);
  const nextExp = getNextExp(level);
  const [showAddModal, setShowAddModal] = useState(false);

  // ...既存のhandleAddExercise, handleDeleteExercise, handleEditExercise, handleDoExercise...
   const handleAddExercise = (ex: Omit<Exercise, "id" | "userId" | "type" | "createdAt"> & { tags?: string[] }) => {
    console.log("Adding exercise:", ex);
    console.log(ex);
     const newEx: Exercise = {
       ...ex,
       id: Date.now().toString(),
       userId: 'u1',
       type: 'WEIGHT',
       tags: ex.tags || [],
       createdAt: new Date().toISOString(),
     };
     setExercises([...exercises, newEx]);
   };
  const handleDeleteExercise = (id: string) => {
    setExercises(exercises.filter((ex: Exercise) => ex.id !== id));
  };
  // 編集モーダルから渡される: (id, name, tags)
  const handleEditExercise = (id: string, newName?: string, newTags?: string[]) => {
    setExercises(exercises.map((ex: Exercise) =>
      ex.id === id
        ? { ...ex, name: newName !== undefined ? newName : ex.name, tags: newTags !== undefined ? newTags : ex.tags }
        : ex
    ));
  };
  // sets: [{weight, reps}][] を受け取る
  const handleDoExercise = (payload: any) => {
    let exId, sets;
    if (typeof payload === 'string') {
      exId = payload;
      sets = [{ weight: 0, reps: 1 }];
    } else {
      exId = payload.exId;
      sets = payload.sets;
    }
    const ex = exercises.find((e: Exercise) => e.id === exId);
    if (!ex) return;
    // XP計算: 1セットごとに (重量kg * 回数) / 10 を加算
    const gainedExp = sets.reduce((sum: number, s: { weight: number|string; reps: number|string }) => {
      const w = Number(s.weight) || 0;
      const r = Number(s.reps) || 0;
      return sum + Math.max(1, Math.floor((w * r) / 10));
    }, 0);
    let newExp = exp + gainedExp;
    let newLevel = level;
    let leveledUp = false;
    while (newExp >= getNextExp(newLevel)) {
      newExp -= getNextExp(newLevel);
      newLevel++;
      leveledUp = true;
    }
    setExp(newExp);
    setLevel(newLevel);
    // YYYY-MM-DD形式で日付を保存
    const todayStr = new Date().toISOString().slice(0, 10);
    setHistory([
      { date: todayStr, sets, ...ex },
      ...history,
    ]);
    if (leveledUp) alert("レベルアップ！");
  };

  React.useEffect(() => {
    const listener = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      handleDoExercise(customEvent.detail);
    };
    window.addEventListener('doExercise', listener);
    return () => window.removeEventListener('doExercise', listener);
  }, [exercises, exp, level, history]);

  return (
    <div className="main-layout">
      <nav style={{ marginBottom: 16 }}>
        <button onClick={() => setPage('home')}>ホーム</button>
        <button onClick={() => setPage('record')}>記録</button>
  <button onClick={() => setPage('detail')}>カレンダー</button>
      </nav>
      {page === 'home' && (
        <Home
          levelState={{ level, currentXp: exp, totalXp: exp, streakDays: 1, lastCheckInAt: new Date().toISOString(), userId: 'u1' }}
          streak={1}
          nextXp={nextExp}
          recentPr={undefined}
        />
      )}
      {page === 'record' && (
        <>
          <SessionForm exercises={exercises} history={history} />
        </>
      )}
      {page === 'detail' && (
        <Calendar history={history} />
      )}
      {/* 既存の機能も一時的に残す */}
      <hr />
      {page === 'home' && (
        <>
          <RPGStatus level={level} exp={exp} nextExp={nextExp} />
          <ExerciseList
            exercises={exercises}
            onDelete={handleDeleteExercise}
            onEdit={handleEditExercise}
            onAddClick={() => setShowAddModal(true)}
            onAdd={ex => { handleAddExercise(ex); }}
          />
        </>
      )}
    </div>
  );
};

export default App;
