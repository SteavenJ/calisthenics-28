import { getSupabaseClient } from '@/lib/supabase';
import { LeaderboardEntry, PvPRoom, SetResult, UserProfile, WorkoutLog } from '@/types/workout';

export interface DbProfileRow {
  id: string;
  display_name: string;
  avatar_color: string;
  xp: number;
  streak: number;
  scaling_factor: number;
  active_program_id: string;
  current_day: number;
  start_date: string;
  best_max_pushups: number;
  updated_at?: string;
}

export interface DbWorkoutLogRow {
  id?: string;
  user_id: string;
  program_id: string;
  day_number: number;
  completion_ratio: number;
  scaling_used: number;
  xp_earned: number;
  max_test_result: number | null;
  status: 'completed' | 'partial' | 'missed';
  results_json: SetResult[];
  completed_at: string;
}

export function toDbProfile(userId: string, p: UserProfile): DbProfileRow {
  return {
    id: userId,
    display_name: p.displayName.slice(0, 40) || 'Operative',
    avatar_color: p.avatarColor,
    xp: Math.max(0, p.xp),
    streak: Math.max(0, p.streak),
    scaling_factor: Math.min(1, Math.max(0.7, Number(p.scalingFactor.toFixed(2)))),
    active_program_id: p.activeProgramId,
    current_day: Math.max(1, p.currentDay),
    start_date: p.startDate || '2027-01-01',
    best_max_pushups: Math.max(0, p.bestMaxPushUps),
    updated_at: new Date().toISOString(),
  };
}

export function fromDbProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    avatarColor: row.avatar_color,
    xp: row.xp,
    streak: row.streak,
    scalingFactor: Number(row.scaling_factor),
    activeProgramId: row.active_program_id,
    currentDay: row.current_day,
    startDate: row.start_date || '2027-01-01',
    bestMaxPushUps: row.best_max_pushups,
  };
}

export function toDbLog(userId: string, log: WorkoutLog): DbWorkoutLogRow {
  return {
    user_id: userId,
    program_id: log.programId,
    day_number: log.dayNumber,
    completion_ratio: Math.min(1, Math.max(0, Number(log.completionRatio.toFixed(3)))),
    scaling_used: Math.min(1, Math.max(0.7, Number(log.scalingUsed.toFixed(2)))),
    xp_earned: Math.max(0, log.xpEarned),
    max_test_result: log.maxTestResult ?? null,
    status: log.status,
    results_json: log.results,
    completed_at: log.completedAt,
  };
}

export function fromDbLog(row: DbWorkoutLogRow): WorkoutLog {
  return {
    id: row.id || `cloud-${row.program_id}-${row.day_number}`,
    programId: row.program_id,
    dayNumber: row.day_number,
    completedAt: row.completed_at,
    completionRatio: Number(row.completion_ratio),
    scalingUsed: Number(row.scaling_used),
    xpEarned: row.xp_earned,
    maxTestResult: row.max_test_result ?? undefined,
    results: Array.isArray(row.results_json) ? row.results_json : [],
    status: row.status,
  };
}

export async function ensureCloudSession(): Promise<{
  id: string;
  email: string;
  isAnonymous: boolean;
} | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  const { data } = await sb.auth.getSession();
  if (data.session?.user) {
    const u = data.session.user;
    return {
      id: u.id,
      email: u.email || 'Anonim',
      isAnonymous: Boolean(u.is_anonymous),
    };
  }

  const { data: anonData, error } = await sb.auth.signInAnonymously();
  if (error || !anonData.user) return null;
  return {
    id: anonData.user.id,
    email: 'Anonim',
    isAnonymous: true,
  };
}

export async function fetchCloudProfile(userId: string): Promise<UserProfile | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return fromDbProfile(data as DbProfileRow);
}

export async function upsertCloudProfile(userId: string, profile: UserProfile): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('profiles').upsert(toDbProfile(userId, profile));
  return !error;
}

export async function fetchCloudLogs(userId: string): Promise<WorkoutLog[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false });
  if (error || !data) return [];
  return (data as DbWorkoutLogRow[]).map(fromDbLog);
}

export async function insertCloudLog(userId: string, log: WorkoutLog): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('workout_logs').insert(toDbLog(userId, log));
  return !error;
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from('global_leaderboard')
    .select('*')
    .limit(50);
  if (error || !data) return [];
  return data.map((row: Record<string, unknown>) => ({
    userId: String(row.user_id),
    displayName: String(row.display_name),
    avatarColor: String(row.avatar_color || '#dc2626'),
    xp: Number(row.xp || 0),
    streak: Number(row.streak || 0),
    currentDay: Number(row.current_day || 1),
    completionRate: 100,
    bestMaxPushUps: Number(row.best_max_pushups || 0),
    lastActiveAt: String(row.last_active_at || new Date().toISOString()),
  }));
}

export function mapCloudRoom(
  roomRow: {
    id: string;
    code: string;
    name: string;
    program_id: string;
    created_by: string | null;
  },
  memberProfiles: DbProfileRow[]
): PvPRoom {
  return {
    id: roomRow.id,
    code: roomRow.code,
    name: roomRow.name,
    programId: roomRow.program_id,
    createdBy: roomRow.created_by || '',
    members: memberProfiles.map((p) => ({
      userId: p.id,
      displayName: p.display_name,
      avatarColor: p.avatar_color || '#dc2626',
      xp: Number(p.xp || 0),
      streak: Number(p.streak || 0),
      currentDay: Number(p.current_day || 1),
      completionRate: 100,
      bestMaxPushUps: Number(p.best_max_pushups || 0),
      lastActiveAt: p.updated_at || new Date().toISOString(),
    })),
  };
}

async function fetchMembersForRoom(roomId: string): Promise<DbProfileRow[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data: memberships } = await sb
    .from('pvp_members')
    .select('user_id')
    .eq('room_id', roomId);
  const userIds = (memberships || []).map((m: { user_id: string }) => m.user_id);
  if (userIds.length === 0) return [];
  const { data: profiles } = await sb
    .from('profiles')
    .select('*')
    .in('id', userIds);
  return (profiles as DbProfileRow[]) || [];
}

export async function fetchCloudRooms(userId: string): Promise<PvPRoom[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data: memberships } = await sb
    .from('pvp_members')
    .select('room_id')
    .eq('user_id', userId);
  const roomIds = (memberships || []).map((m: { room_id: string }) => m.room_id);
  if (roomIds.length === 0) return [];

  const { data: roomsData } = await sb
    .from('pvp_rooms')
    .select('*')
    .in('id', roomIds);
  if (!roomsData) return [];

  return Promise.all(
    roomsData.map(async (r) => {
      const members = await fetchMembersForRoom(r.id);
      return mapCloudRoom(r, members);
    })
  );
}

export async function createCloudRoom(
  userId: string,
  room: PvPRoom
): Promise<PvPRoom | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from('pvp_rooms')
    .insert({
      code: room.code.toUpperCase(),
      name: room.name,
      program_id: room.programId,
      created_by: userId,
    })
    .select('*')
    .single();
  if (error || !data) return null;
  await sb.from('pvp_members').upsert({ room_id: data.id, user_id: userId });
  const members = await fetchMembersForRoom(data.id);
  return mapCloudRoom(data, members);
}

export async function joinCloudRoomByCode(
  userId: string,
  rawCode: string
): Promise<PvPRoom | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  let { data: roomRow } = await sb
    .from('pvp_rooms')
    .select('*')
    .eq('code', code)
    .maybeSingle();

  // Auto-seed default FIT28 room in Supabase if it doesn't exist yet
  if (!roomRow && code === 'FIT28') {
    const { data: seeded } = await sb
      .from('pvp_rooms')
      .insert({
        code: 'FIT28',
        name: '28-Day Squad',
        program_id: 'calisthenics-28-default',
        created_by: userId,
      })
      .select('*')
      .maybeSingle();
    roomRow = seeded;
  }

  if (!roomRow) return null;

  const { error: joinErr } = await sb
    .from('pvp_members')
    .upsert({ room_id: roomRow.id, user_id: userId });
  if (joinErr) return null;

  const members = await fetchMembersForRoom(roomRow.id);
  return mapCloudRoom(roomRow, members);
}

export function subscribePvPRealtime(onUpdate: () => void): () => void {
  const sb = getSupabaseClient();
  if (!sb) return () => {};
  const channel = sb
    .channel('pvp-live-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'profiles' },
      () => onUpdate()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'pvp_members' },
      () => onUpdate()
    )
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}
