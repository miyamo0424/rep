import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DB as DBTypes, Exercise, WorkoutSession, WorkoutSet, PersonalRecord, XpEvent } from '../types/db.types';
import { requiredXp } from '../lib/xp';

export type DB = DBTypes;

type State = {
  db: DB;
  addExercise: (name: string, tagIds?: string[]) => Exercise;
  updateExercise: (id: string, patch: Partial<Exercise>) => void;
  deleteExercise: (id: string) => void;
  addTag: (name: string) => { id: string; name: string };
  updateTag: (id: string, name: string) => void;
  addSessionWithSets: (date: string, items: Omit<WorkoutSet, 'id'>[]) => WorkoutSession;
  recordPersonalRecord: (pr: PersonalRecord) => void;
  appendXpEvent: (e: XpEvent) => boolean; // returns true if appended
  grantXp: (amount: number) => { newXp: number; leveledUp: boolean };
  // selectors
  getExercises: () => Exercise[];
  getTags: () => DBTypes['tags'] | undefined;
  // business helpers
  isNewWeightPR: (exerciseId: string, weight: number) => boolean;
  isNewRepPR: (exerciseId: string, weight: number, reps: number) => boolean;
  estimate1RM: (weight: number, reps: number) => number;
  maxPerExercise: (exerciseId: string) => { weight: number; date?: string } | null;
  recentPerExercise: (exerciseId: string) => { weight: number; reps: number; date?: string } | null;
  sessionsByDate: () => Record<string, WorkoutSession[]>;
  streakDays: (upToDate?: string) => number;
  saveSessionWithXp: (date: string, items: Omit<WorkoutSet, 'id'>[]) => { xpGained: number; leveledUp: boolean };
  // backup/import
  exportDB: () => string;
  importDB: (json: string, mode?: 'overwrite' | 'merge') => { success: boolean; error?: string };
};

function genId(prefix = '') {
  return prefix + Math.random().toString(36).slice(2, 9);
}

const initialDB: DB = { __version: 1, user: { level: 1, xp: 0 }, tags: [], exercises: [], sessions: [], prs: [], xpEvents: [] };

export const useStore = create<State>()(
  persist<State>(
    (set, get) => ({
      db: initialDB,
      addExercise: (name: string, tagIds: string[] = []) => {
        const id = genId('ex_');
        const ex: Exercise = { id, name, tagIds };
        set((s) => ({ db: { ...s.db, exercises: [...(s.db.exercises || []), ex] } }));
        return ex;
      },
      addTag: (name: string) => {
        const id = genId('tag_');
        const tag = { id, name };
        set((s) => ({ db: { ...s.db, tags: [...(s.db.tags || []), tag] } }));
        return tag;
      },
      updateTag: (id: string, name: string) => {
        set((s) => ({ db: { ...s.db, tags: (s.db.tags || []).map((t) => (t.id === id ? { ...t, name } : t)) } }));
      },
      updateExercise: (id: string, patch: Partial<Exercise>) => {
        set((s) => ({
          db: {
            ...s.db,
            exercises: (s.db.exercises || []).map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        }));
      },
      deleteExercise: (id: string) => {
        set((s) => ({
          db: {
            ...s.db,
            exercises: (s.db.exercises || []).filter((e) => e.id !== id),
          },
        }));
      },
      addSessionWithSets: (date: string, items: Omit<WorkoutSet, 'id'>[]) => {
        const sessionId = genId('ss_');
        const sets = items.map((it) => ({ ...it, id: genId('set_') }));
        const session: WorkoutSession = { id: sessionId, date, items: sets };
        // append session
        set((s) => ({ db: { ...s.db, sessions: [...(s.db.sessions || []), session] } }));
        // XP + events would be handled in grantXp/appendXpEvent by caller
        return session;
      },
      saveSessionWithXp: (date: string, items: Omit<WorkoutSet, 'id'>[]) => {
        // create session
        const session = get().addSessionWithSets(date, items);
        let totalXp = 0;
        // per-set XP
        for (const set of session.items) {
          const ev = { id: genId('xp_'), kind: 'set', refId: set.id, amount: 5 } as XpEvent;
          if (get().appendXpEvent(ev)) totalXp += ev.amount;

          // PR checks
          if (get().isNewWeightPR(set.exerciseId, set.weight)) {
            get().recordPersonalRecord({ id: genId('pr_'), exerciseId: set.exerciseId, weight: set.weight, kind: 'weight' });
            const pev = { id: genId('xp_'), kind: 'pr_weight', refId: set.id, amount: 30 } as XpEvent;
            if (get().appendXpEvent(pev)) totalXp += pev.amount;
          }
          if (get().isNewRepPR(set.exerciseId, set.weight, set.reps)) {
            get().recordPersonalRecord({ id: genId('pr_'), exerciseId: set.exerciseId, weight: set.weight, reps: set.reps, kind: 'reps' });
            const pev2 = { id: genId('xp_'), kind: 'pr_reps', refId: set.id, amount: 20 } as XpEvent;
            if (get().appendXpEvent(pev2)) totalXp += pev2.amount;
          }
        }

        // session completion bonus (4+ sets in that date)
        const sessions = get().db.sessions || [];
        const setsCount = sessions.filter((s) => s.date === date).reduce((acc, s) => acc + (s.items?.length || 0), 0);
        if (setsCount >= 4) {
          const sev = { id: genId('xp_'), kind: 'session', refId: date, amount: 20 } as XpEvent;
          if (get().appendXpEvent(sev)) totalXp += sev.amount;
        }

        // streak bonus
        const streak = get().streakDays(date);
        const streakBonus = 10 * Math.min(streak, 7);
        if (streakBonus > 0) {
          const sve = { id: genId('xp_'), kind: 'streak', refId: date, amount: streakBonus } as XpEvent;
          if (get().appendXpEvent(sve)) totalXp += sve.amount;
        }

        const res = get().grantXp(totalXp);
        return { xpGained: totalXp, leveledUp: res.leveledUp };
      },
      isNewWeightPR: (exerciseId: string, weight: number) => {
        const prs = get().db.prs || [];
        const max = prs.filter((p) => p.exerciseId === exerciseId && p.kind === 'weight').reduce((acc, p) => Math.max(acc, p.weight || 0), 0);
        return weight > max;
      },
      isNewRepPR: (exerciseId: string, weight: number, reps: number) => {
        const prs = get().db.prs || [];
        const sameWeight = prs.filter((p) => p.exerciseId === exerciseId && p.kind === 'reps' && p.weight === weight).reduce((acc, p) => Math.max(acc, p.reps || 0), 0);
        return reps > sameWeight;
      },
      estimate1RM: (weight: number, reps: number) => Math.round(weight * (1 + reps / 30)),
      maxPerExercise: (exerciseId: string) => {
        const sessions = get().db.sessions || [];
        let best: { weight: number; date?: string } | null = null;
        for (const s of sessions) {
          for (const it of s.items) {
            if (it.exerciseId === exerciseId) {
              if (!best || it.weight > best.weight) best = { weight: it.weight, date: s.date };
            }
          }
        }
        return best;
      },
      recentPerExercise: (exerciseId: string) => {
        const sessions = (get().db.sessions || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
        for (const s of sessions) {
          const it = s.items.find((it) => it.exerciseId === exerciseId);
          if (it) return { weight: it.weight, reps: it.reps, date: s.date };
        }
        return null;
      },
      sessionsByDate: () => {
        const map: Record<string, WorkoutSession[]> = {};
        for (const s of get().db.sessions || []) {
          map[s.date] = map[s.date] || [];
          map[s.date].push(s);
        }
        return map;
      },
      streakDays: (upToDate?: string) => {
        const sessions = (get().db.sessions || []).map((s) => s.date);
        const uniq = Array.from(new Set(sessions)).sort();
        if (!upToDate) upToDate = new Date().toISOString().slice(0, 10);
        // count consecutive days ending at upToDate
        let streak = 0;
        let cursor = new Date(upToDate);
        while (true) {
          const curStr = cursor.toISOString().slice(0, 10);
          if (uniq.includes(curStr)) {
            streak += 1;
            cursor.setDate(cursor.getDate() - 1);
          } else break;
        }
        return streak;
      },
      recordPersonalRecord: (pr: PersonalRecord) => {
        set((s) => ({ db: { ...s.db, prs: [...(s.db.prs || []), pr] } }));
      },
      appendXpEvent: (e: XpEvent) => {
        const events = get().db.xpEvents || [];
        const exists = events.some((ev) => ev.kind === e.kind && ev.refId === e.refId);
        if (exists) return false;
        set((s) => ({ db: { ...s.db, xpEvents: [...(s.db.xpEvents || []), e] } }));
        return true;
      },
      grantXp: (amount: number) => {
        const db = get().db;
        let newXp = db.user.xp + amount;
        let level = db.user.level;
        let leveledUp = false;
        while (newXp >= requiredXp(level + 1)) {
          newXp -= requiredXp(level + 1);
          level += 1;
          leveledUp = true;
        }
        set((s) => ({ db: { ...s.db, user: { ...s.db.user, xp: newXp, level } } }));
        return { newXp, leveledUp };
      },
  getExercises: () => (get().db.exercises || []),
  getTags: () => get().db.tags,
      exportDB: () => {
        try {
          return JSON.stringify(get().db, null, 2);
        } catch (err) {
          return '';
        }
      },
      importDB: (json: string, mode: 'overwrite' | 'merge' = 'overwrite') => {
        try {
          const parsed = JSON.parse(json) as DB;
          // basic shape validation
          if (!parsed || typeof parsed !== 'object') return { success: false, error: 'invalid_json' };
          if (!('user' in parsed) || !('exercises' in parsed) || !('sessions' in parsed)) {
            return { success: false, error: 'missing_required_fields' };
          }
          // version check
          if (typeof parsed.__version === 'number' && parsed.__version !== initialDB.__version) {
            return { success: false, error: `version_mismatch: expected ${initialDB.__version}, got ${parsed.__version}` };
          }

          if (mode === 'overwrite') {
            set(() => ({ db: parsed }));
          } else {
            // merge simplistic: prefer parsed values, but keep existing arrays merged by id
            set((s) => {
              const merged: DB = { ...s.db, ...parsed };
              // merge arrays by id when present
              const mergeById = <T extends { id?: string }>(a?: T[], b?: T[]) => {
                const map = new Map<string, T>();
                (a || []).forEach((el) => { if (el.id) map.set(el.id!, el); });
                (b || []).forEach((el) => { if (el.id) map.set(el.id!, el); });
                return Array.from(map.values());
              };
              merged.exercises = mergeById(s.db.exercises, parsed.exercises);
              merged.sessions = mergeById(s.db.sessions, parsed.sessions) as any;
              merged.prs = mergeById(s.db.prs, parsed.prs) as any;
              merged.xpEvents = mergeById(s.db.xpEvents, parsed.xpEvents) as any;
              merged.tags = mergeById(s.db.tags, parsed.tags) as any;
              return { db: merged };
            });
          }
          return { success: true };
        } catch (err: any) {
          return { success: false, error: err?.message || String(err) };
        }
      },
    }),
    {
      name: 'rep:v1:db',
  migrate(persistedState: unknown, _version: number) {
        // placeholder: if version mismatches, implement migrations here.
        // For now just return persistedState as-is (typed as any)
        return persistedState as any;
      },
    }
  )
);
