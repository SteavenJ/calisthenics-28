import { CALISTHENICS_28_PROGRAM } from '@/data/calisthenics28';
import { PHASE_PROGRAMS } from '@/data/phases';
import { LeaderboardEntry, PvPRoom, UserProfile, WorkoutLog, WorkoutProgram } from '@/types/workout';

const KEYS = {
  PROFILE: 'cal28_profile_v1',
  PROGRAMS: 'cal28_programs_v2',
  LOGS: 'cal28_logs_v1',
  ROOMS: 'cal28_pvp_rooms_v1',
};

export const DEFAULT_PROFILE: UserProfile = {
  id: 'local-user-1',
  displayName: 'Steaven',
  avatarColor: '#2563eb',
  xp: 0,
  streak: 0,
  scalingFactor: 1.0,
  activeProgramId: CALISTHENICS_28_PROGRAM.id,
  currentDay: 1,
  startDate: '2027-01-01',
  bestMaxPushUps: 0,
};

export const SEED_GLOBAL_PLAYERS: LeaderboardEntry[] = [
  {
    userId: 'seed-vonny',
    displayName: 'Vonny Ivanka',
    avatarColor: '#ec4899',
    xp: 640,
    streak: 5,
    currentDay: 6,
    completionRate: 96,
    bestMaxPushUps: 18,
    lastActiveAt: '2026-12-11T08:30:00Z',
  },
  {
    userId: 'seed-budi',
    displayName: 'Budi Santoso',
    avatarColor: '#10b981',
    xp: 920,
    streak: 8,
    currentDay: 10,
    completionRate: 92,
    bestMaxPushUps: 24,
    lastActiveAt: '2026-12-11T07:15:00Z',
  },
  {
    userId: 'seed-andi',
    displayName: 'Andi Wijaya',
    avatarColor: '#f59e0b',
    xp: 410,
    streak: 3,
    currentDay: 4,
    completionRate: 85,
    bestMaxPushUps: 12,
    lastActiveAt: '2026-12-10T19:40:00Z',
  },
];

export const DEFAULT_ROOMS: PvPRoom[] = [
  {
    id: 'room-gentlemen-40',
    code: 'FIT28',
    name: '28-Day Squad',
    programId: CALISTHENICS_28_PROGRAM.id,
    createdBy: 'local-user-1',
    members: [SEED_GLOBAL_PLAYERS[0], SEED_GLOBAL_PLAYERS[2]],
  },
];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('cal28-sync', { detail: { key } }));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProfile(): UserProfile {
  return safeRead<UserProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
}

export function saveProfile(profile: UserProfile): void {
  safeWrite(KEYS.PROFILE, profile);
}

export function loadPrograms(): WorkoutProgram[] {
  const builtIns = [CALISTHENICS_28_PROGRAM, ...PHASE_PROGRAMS];
  const stored = safeRead<WorkoutProgram[]>(KEYS.PROGRAMS, []);
  if (!stored.length) {
    return builtIns;
  }
  const missingBuiltIns = builtIns.filter((b) => !stored.some((s) => s.id === b.id));
  return [...stored, ...missingBuiltIns];
}

export function savePrograms(programs: WorkoutProgram[]): void {
  safeWrite(KEYS.PROGRAMS, programs);
}

export function loadLogs(): WorkoutLog[] {
  return safeRead<WorkoutLog[]>(KEYS.LOGS, []);
}

export function saveLogs(logs: WorkoutLog[]): void {
  safeWrite(KEYS.LOGS, logs);
}

export function loadRooms(): PvPRoom[] {
  return safeRead<PvPRoom[]>(KEYS.ROOMS, DEFAULT_ROOMS);
}

export function saveRooms(rooms: PvPRoom[]): void {
  safeWrite(KEYS.ROOMS, rooms);
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
