export type ID = string;

export type Tag = { id: ID; name: string };

export type Exercise = { id: ID; name: string; tagIds: ID[] };

export type WorkoutSet = { id: ID; exerciseId: ID; weight: number; reps: number; note?: string };

export type WorkoutSession = { id: ID; date: string; items: WorkoutSet[] };

export type PersonalRecord = { id: ID; exerciseId: ID; weight?: number; reps?: number; kind: 'weight' | 'reps' };

export type XpEvent = { id: ID; kind: string; refId: string; amount: number };

export type User = { id?: ID; level: number; xp: number };

export type DB = {
  __version: number;
  user: User;
  tags?: Tag[];
  exercises?: Exercise[];
  sessions?: WorkoutSession[];
  prs?: PersonalRecord[];
  xpEvents?: XpEvent[];
};
