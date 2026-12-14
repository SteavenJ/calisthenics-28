import { describe, expect, it } from 'vitest';
import {
  calculateSessionXP,
  computeNextScalingFactor,
  getAdjustedTarget,
  isDayLocked,
} from '@/lib/adaptive';
import { ProgramExercise } from '@/types/workout';

describe('Adaptive Engine (Opsi B)', () => {
  const pushUps: ProgramExercise = {
    id: 'ex-1',
    exerciseKey: 'push_ups',
    sets: 3,
    target: 10,
    restSeconds: 45,
  };

  const plank: ProgramExercise = {
    id: 'ex-2',
    exerciseKey: 'plank',
    sets: 1,
    target: 20,
    restSeconds: 45,
  };

  it('scales target reps and respects safe minimum floor', () => {
    expect(getAdjustedTarget(pushUps, 1.0)).toBe(10);
    expect(getAdjustedTarget(pushUps, 0.8)).toBe(8);
    expect(getAdjustedTarget({ ...pushUps, target: 3 }, 0.7)).toBe(3);
    expect(getAdjustedTarget(plank, 0.7)).toBe(14);
    expect(getAdjustedTarget({ ...plank, target: 10 }, 0.7)).toBe(10);
  });

  it('reduces scaling factor by 10% when session is missed or < 80% completed', () => {
    const missed = computeNextScalingFactor(1.0, 0, true);
    expect(missed.nextScaling).toBe(0.9);

    const partial = computeNextScalingFactor(0.9, 0.65, false);
    expect(partial.nextScaling).toBe(0.8);

    // Floor at 0.70
    const floored = computeNextScalingFactor(0.7, 0.5, true);
    expect(floored.nextScaling).toBe(0.7);
  });

  it('recovers scaling factor by +5% when completion >= 95%', () => {
    const recovered = computeNextScalingFactor(0.8, 0.96, false);
    expect(recovered.nextScaling).toBe(0.85);

    const capped = computeNextScalingFactor(1.0, 1.0, false);
    expect(capped.nextScaling).toBe(1.0);
  });

  it('calculates fair PvP XP with streak and test day bonus', () => {
    expect(calculateSessionXP(1.0, 3, false)).toBe(130);
    expect(calculateSessionXP(1.0, 5, true, 20)).toBe(210);
  });

  it('locks a day once it has been completed, partial, or missed (no repeats)', () => {
    const logs = [
      {
        id: 'l1',
        programId: 'fase-00',
        dayNumber: 1,
        completedAt: '2027-01-01T10:00:00Z',
        completionRatio: 1,
        scalingUsed: 1,
        xpEarned: 110,
        results: [],
        status: 'completed' as const,
      },
      {
        id: 'l2',
        programId: 'fase-00',
        dayNumber: 3,
        completedAt: '2027-01-03T10:00:00Z',
        completionRatio: 0,
        scalingUsed: 1,
        xpEarned: 0,
        results: [],
        status: 'missed' as const,
      },
    ];

    expect(isDayLocked(logs, 'fase-00', 1)).toBe(true);
    expect(isDayLocked(logs, 'fase-00', 3)).toBe(true);
    expect(isDayLocked(logs, 'fase-00', 2)).toBe(false);
    expect(isDayLocked(logs, 'fase-01', 1)).toBe(false);
  });
});
