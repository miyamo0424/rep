// エンティティ定義
export type ExerciseType = 'WEIGHT' | 'BODY';

export interface User {
  id: string;
  name: string;
  tz: string;
  createdAt: string;
}

export interface Profile {
  userId: string;
  height?: number;
  weight?: number;
  goals?: string;
  theme?: string;
}

export interface Exercise {
  id: string;
  userId: string;
  name: string;
  type: ExerciseType;
  tags?: string[];
  muscleGroup?: string;
  incrementKg?: number;
  incrementReps?: number;
  notes?: string;
  createdAt: string;
}

export interface ExerciseStats {
  exerciseId: string;
  maxWeightKg?: number;
  maxReps?: number;
  bestTopSetSetId?: string;
  lastPrAt?: string;
}

export interface Session {
  id: string;
  userId: string;
  date: string;
  startAt?: string;
  endAt?: string;
  note?: string;
  perceivedEffort?: number;
}

export interface Set {
  id: string;
  sessionId: string;
  exerciseId: string;
  order: number;
  weightKg?: number;
  reps: number;
  isTopSet?: boolean;
}

export type XPEventType = 'DAILY' | 'PR_WEIGHT' | 'PR_BODY' | 'SESSION';

export interface XPEvent {
  id: string;
  userId: string;
  date: string;
  type: XPEventType;
  value: number;
  metaJson?: any;
}

export interface LevelState {
  userId: string;
  level: number;
  currentXp: number;
  totalXp: number;
  streakDays: number;
  lastCheckInAt: string;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  condJson?: any;
}

export interface UserBadge {
  userId: string;
  badgeId: string;
  obtainedAt: string;
}
