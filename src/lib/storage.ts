import { CALISTHENICS_28_PROGRAM } from '@/data/calisthenics28';
import { PHASE_PROGRAMS } from '@/data/phases';
import { LeaderboardEntry, PvPRoom, UserProfile, WorkoutLog, WorkoutProgram } from '@/types/workout';

const KEYS = {
  PROFILE: 'cal28_profile_v1',
  PROGRAMS: 'cal28_programs_v2',
  LOGS: 'cal28_logs_v1',
  ROOMS: 'cal28_pvp_rooms_v2',
  NICKNAME_SET: 'cal28_nickname_set_v1',
};

export function generateDefaultCallsign(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Operative #${num}`;
}

export function sanitizeNickname(raw: string): string {
  const trimmed = raw.trim().slice(0, 40);
  return trimmed.length > 0 ? trimmed : generateDefaultCallsign();
}

export function hasSetNickname(): boolean {
  if (typeof window === 'undefined') return true;
  return window.localStorage.getItem(KEYS.NICKNAME_SET) === 'true';
}

export function markNicknameSet(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.NICKNAME_SET, 'true');
}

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

export const SEED_GLOBAL_PLAYERS: LeaderboardEntry[] = [];

export const DEFAULT_ROOMS: PvPRoom[] = [
  {
    id: 'room-gentlemen-40',
    code: 'FIT28',
    name: '28-Day Squad',
    programId: CALISTHENICS_28_PROGRAM.id,
    createdBy: 'local-user-1',
    members: [],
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
  const stored = safeRead<UserProfile | null>(KEYS.PROFILE, null);
  if (stored) return stored;
  const fresh: UserProfile = {
    ...DEFAULT_PROFILE,
    displayName: generateDefaultCallsign(),
  };
  return fresh;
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

export function resetProgressStorage(): UserProfile {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(KEYS.LOGS);
    window.localStorage.setItem(KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
  }
  return DEFAULT_PROFILE;
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
