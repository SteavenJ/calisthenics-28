export type ExerciseKey =
  | 'push_ups'
  | 'incline_push_ups'
  | 'decline_push_ups'
  | 'squats'
  | 'lunges'
  | 'plank'
  | 'mountain_climbers'
  | 'max_push_ups'
  | 'box_squats'
  | 'table_rows'
  | 'towel_rows'
  | 'planche_lean'
  | 'frog_stand'
  | 'wall_handstand'
  | 'tuck_l_sit'
  | 'pull_ups'
  | 'tuck_planche'
  | 'front_lever'
  | 'handstand_push_ups';

export type MetricType = 'reps' | 'seconds' | 'max_reps';

export interface ExerciseDefinition {
  key: ExerciseKey;
  name: string;
  category: 'upper' | 'lower' | 'core' | 'test';
  metricType: MetricType;
  formCues: string[];
  targetMuscles: string;
}

export interface ProgramExercise {
  id: string;
  exerciseKey: ExerciseKey;
  sets: number;
  /** Reps per set, or seconds per set, or 0 for max test */
  target: number;
  /** e.g., "each" for lunges */
  perSide?: boolean;
  restSeconds: number;
}

export type DayType = 'workout' | 'rest' | 'test';

export interface ProgramDay {
  dayNumber: number;
  type: DayType;
  title: string;
  exercises: ProgramExercise[];
}

export interface WorkoutProgram {
  id: string;
  title: string;
  subtitle: string;
  durationDays: number;
  isDefault?: boolean;
  createdAt: string;
  days: ProgramDay[];
}

export interface SetResult {
  exerciseId: string;
  exerciseKey: ExerciseKey;
  targetSets: number;
  targetPerSet: number;
  actualRepsPerSet: number[];
}

export interface WorkoutLog {
  id: string;
  programId: string;
  dayNumber: number;
  completedAt: string;
  completionRatio: number; // 0..1
  scalingUsed: number; // e.g., 1.0, 0.9, 0.8
  xpEarned: number;
  maxTestResult?: number;
  results: SetResult[];
  status: 'completed' | 'partial' | 'missed';
}

export interface UserProfile {
  id: string;
  displayName: string;
  avatarColor: string;
  xp: number;
  streak: number;
  scalingFactor: number; // 0.70 .. 1.00
  activeProgramId: string;
  currentDay: number;
  startDate: string; // YYYY-MM-DD (default: 2027-01-01)
  bestMaxPushUps: number;
  /** Private body profile fields (never shared on PvP leaderboards) */
  age?: number;
  weightKg?: number;
  heightCm?: number;
  gender?: 'male' | 'female';
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarColor: string;
  xp: number;
  streak: number;
  currentDay: number;
  completionRate: number;
  bestMaxPushUps: number;
  isCurrentUser?: boolean;
  lastActiveAt: string;
}

export interface PvPRoom {
  id: string;
  code: string;
  name: string;
  programId: string;
  createdBy: string;
  members: LeaderboardEntry[];
}
