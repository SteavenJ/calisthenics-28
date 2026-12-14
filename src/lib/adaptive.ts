import { ProgramExercise, WorkoutLog } from '@/types/workout';

/**
 * Returns true if the given day in a program has already been logged
 * (completed, partial, or missed) so it cannot be repeated.
 */
export function isDayLocked(
  logs: WorkoutLog[],
  programId: string,
  dayNumber: number
): boolean {
  return logs.some(
    (l) => l.programId === programId && l.dayNumber === dayNumber
  );
}

const MIN_SCALING = 0.7;
const MAX_SCALING = 1.0;

/**
 * Applies the user's adaptive scaling factor (Opsi B) to an exercise target.
 * Ensures a safe minimum of 3 reps or 10 seconds.
 */
const TIMED_KEYS = new Set([
  'plank',
  'mountain_climbers',
  'planche_lean',
  'frog_stand',
  'wall_handstand',
  'tuck_l_sit',
  'tuck_planche',
  'front_lever',
]);

export function getAdjustedTarget(exercise: ProgramExercise, scalingFactor: number): number {
  if (exercise.exerciseKey === 'max_push_ups' || exercise.target === 0) {
    return 0;
  }
  const scaled = Math.round(exercise.target * scalingFactor);
  const minFloor = TIMED_KEYS.has(exercise.exerciseKey) ? 10 : 3;
  return Math.max(minFloor, scaled);
}

/**
 * Computes the next scaling factor after a workout session or missed day (Opsi B):
 * - Missed day or completion < 80%: scale down by 10% (floor 0.70)
 * - Completion >= 95%: recover +5% toward 1.00
 * - Otherwise (80% - 94%): keep current scalingFactor
 */
export function computeNextScalingFactor(
  currentScaling: number,
  completionRatio: number,
  wasMissed = false
): { nextScaling: number; reason: string } {
  if (wasMissed) {
    const next = Math.max(MIN_SCALING, Number((currentScaling - 0.1).toFixed(2)));
    return {
      nextScaling: next,
      reason:
        next < currentScaling
          ? `Hari terlewat: target sesi berikutnya disesuaikan ke ${Math.round(next * 100)}% agar aman & tetap konsisten.`
          : 'Target tetap di level pemulihan minimum (70%) agar mudah dilanjutkan.',
    };
  }

  if (completionRatio < 0.8) {
    const next = Math.max(MIN_SCALING, Number((currentScaling - 0.1).toFixed(2)));
    return {
      nextScaling: next,
      reason: `Penyelesaian ${Math.round(completionRatio * 100)}% (<80%): target sesi berikutnya diturunkan ke ${Math.round(next * 100)}%.`,
    };
  }

  if (completionRatio >= 0.95 && currentScaling < MAX_SCALING) {
    const next = Math.min(MAX_SCALING, Number((currentScaling + 0.05).toFixed(2)));
    return {
      nextScaling: next,
      reason: `Performa solid (${Math.round(completionRatio * 100)}%): target dinaikkan bertahap ke ${Math.round(next * 100)}%.`,
    };
  }

  return {
    nextScaling: currentScaling,
    reason: `Target terjaga di ${Math.round(currentScaling * 100)}%. Pertahankan ritme!`,
  };
}

/**
 * Fair PvP XP formula: rewards consistency, completion %, and Test Day effort
 * without punishing users who are on an adaptive deload.
 */
export function calculateSessionXP(
  completionRatio: number,
  streak: number,
  isTestDay: boolean,
  maxTestResult?: number
): number {
  const baseXP = Math.round(completionRatio * 100);
  const streakBonus = Math.min(streak * 10, 100);
  const testBonus = isTestDay && maxTestResult ? Math.min(maxTestResult * 3, 150) : 0;
  return baseXP + streakBonus + testBonus;
}
