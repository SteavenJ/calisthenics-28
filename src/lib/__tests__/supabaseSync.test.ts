import { describe, expect, it } from 'vitest';
import {
  fromDbLog,
  fromDbProfile,
  mapCloudRoom,
  toDbLog,
  toDbProfile,
} from '@/lib/supabaseSync';
import { UserProfile, WorkoutLog } from '@/types/workout';

describe('Supabase Sync Mappers (TDD)', () => {
  it('maps UserProfile <-> Supabase profiles row accurately', () => {
    const profile: UserProfile = {
      id: 'user-uuid-1',
      displayName: 'Steaven',
      avatarColor: '#dc2626',
      xp: 250,
      streak: 3,
      scalingFactor: 0.9,
      activeProgramId: 'fase-00',
      currentDay: 4,
      startDate: '2027-01-01',
      bestMaxPushUps: 15,
    };

    const dbRow = toDbProfile('user-uuid-1', profile);
    expect(dbRow.id).toBe('user-uuid-1');
    expect(dbRow.display_name).toBe('Steaven');
    expect(dbRow.scaling_factor).toBe(0.9);
    expect(dbRow.start_date).toBe('2027-01-01');

    const roundTrip = fromDbProfile(dbRow);
    expect(roundTrip).toEqual(profile);
  });

  it('maps WorkoutLog <-> Supabase workout_logs row accurately', () => {
    const log: WorkoutLog = {
      id: 'log-1',
      programId: 'fase-00',
      dayNumber: 1,
      completedAt: '2027-01-01T10:00:00Z',
      completionRatio: 1,
      scalingUsed: 1,
      xpEarned: 110,
      maxTestResult: undefined,
      results: [],
      status: 'completed',
    };

    const dbRow = toDbLog('user-uuid-1', log);
    expect(dbRow.user_id).toBe('user-uuid-1');
    expect(dbRow.day_number).toBe(1);
    expect(dbRow.xp_earned).toBe(110);

    const roundTrip = fromDbLog(dbRow);
    expect(roundTrip.programId).toBe('fase-00');
    expect(roundTrip.dayNumber).toBe(1);
    expect(roundTrip.status).toBe('completed');
  });

  it('maps a cloud PvP room with member profiles cleanly', () => {
    const room = mapCloudRoom(
      {
        id: 'room-uuid-1',
        code: 'ABCD12',
        name: 'Tim Alpha',
        program_id: 'fase-01',
        created_by: 'u1',
      },
      [
        {
          id: 'u1',
          display_name: 'Steaven',
          avatar_color: '#dc2626',
          xp: 120,
          streak: 2,
          scaling_factor: 1,
          active_program_id: 'fase-01',
          current_day: 2,
          start_date: '2027-01-01',
          best_max_pushups: 15,
        },
      ]
    );

    expect(room.id).toBe('room-uuid-1');
    expect(room.code).toBe('ABCD12');
    expect(room.members).toHaveLength(1);
    expect(room.members[0].displayName).toBe('Steaven');
    expect(room.members[0].xp).toBe(120);
  });
});
