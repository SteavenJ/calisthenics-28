import { ExerciseKey, ProgramDay, ProgramExercise, WorkoutProgram } from '@/types/workout';

export interface PlacementTestInput {
  inclinePushUps: number;
  plankSeconds: number;
  boxSquats: number;
  hasJointSensitivity: boolean;
  cleanPullUps: number;
}

export interface PlacementTestResult {
  recommendedPhaseId: 'fase-00' | 'fase-01';
  pullTrackReadyFase03: boolean;
  summary: string;
}

/**
 * Evaluates the "Tes 2 Menit" placement test:
 * - Pass criteria: >= 10 incline push-ups, >= 30s plank, >= 15 box squats
 * - Any joint/knee/back sensitivity -> safely starts at Fase 00
 * - >= 3 clean pull-ups -> flags Pull track ready for Fase 03
 */
export function evaluatePlacementTest(input: PlacementTestInput): PlacementTestResult {
  const passedCore =
    input.inclinePushUps >= 10 &&
    input.plankSeconds >= 30 &&
    input.boxSquats >= 15;

  const pullTrackReadyFase03 = input.cleanPullUps >= 3;

  if (input.hasJointSensitivity) {
    return {
      recommendedPhaseId: 'fase-00',
      pullTrackReadyFase03,
      summary:
        'Disarankan mulai dari Fase 00 (Fondasi dari Nol) untuk menjaga keamanan sendi/lutut, tanpa lompatan.',
    };
  }

  if (!passedCore) {
    return {
      recommendedPhaseId: 'fase-00',
      pullTrackReadyFase03,
      summary:
        'Mulai dari Fase 00 (2–4 minggu, 3x/minggu) untuk membangun kekuatan dasar sebelum Tes 2 Menit ulang.',
    };
  }

  return {
    recommendedPhaseId: 'fase-01',
    pullTrackReadyFase03,
    summary: pullTrackReadyFase03
      ? 'Lulus Tes 2 Menit! Mulai dari Fase 01 (Beginner) — khusus track Pull Anda sudah siap di level Fase 03.'
      : 'Lulus Tes 2 Menit! Anda siap langsung masuk ke Fase 01 (Beginner • 4x/minggu Hari A–D).',
  };
}

/**
 * Generates a 30-minute Express version of a workout day:
 * halves set count (min 1 set) and caps rest at 45s while still counting toward progression.
 */
export function getExpressDay(day: ProgramDay): ProgramDay {
  if (day.type === 'rest') return day;
  return {
    ...day,
    title: `${day.title} (Express 30m)`,
    exercises: day.exercises.map((ex) => ({
      ...ex,
      sets: Math.max(1, Math.ceil(ex.sets / 2)),
      restSeconds: Math.min(45, ex.restSeconds || 45),
    })),
  };
}

const pEx = (
  idPrefix: string,
  idx: number,
  exerciseKey: ExerciseKey,
  sets: number,
  target: number,
  restSeconds = 60,
  perSide = false
): ProgramExercise => ({
  id: `${idPrefix}-${idx}`,
  exerciseKey,
  sets,
  target,
  restSeconds,
  perSide,
});

/**
 * Helper to build a 28-day (4 weeks x 7 days) KaburGym-aligned schedule
 * with 4 training days/week (Hari A, B, C, D), never > 2 consecutive workout days,
 * and Test Days on Day 14 and Day 28.
 */
function build28DayABCDPhase(
  prefix: string,
  buildSlot: (week: number, slot: 0 | 1 | 2 | 3, dayNumber: number) => ProgramDay
): ProgramDay[] {
  return Array.from({ length: 28 }, (_, i) => {
    const dayNumber = i + 1;
    const week = Math.floor(i / 7); // 0..3
    const dayInWeek = i % 7; // 0..6

    if (dayInWeek === 0) return buildSlot(week, 0, dayNumber); // Hari A
    if (dayInWeek === 1) return buildSlot(week, 1, dayNumber); // Hari B
    if (dayInWeek === 2) {
      return { dayNumber, type: 'rest', title: `Day ${dayNumber} • Rest Day`, exercises: [] };
    }
    if (dayInWeek === 3) return buildSlot(week, 2, dayNumber); // Hari C
    if (dayInWeek === 4) return buildSlot(week, 3, dayNumber); // Hari D
    if (dayInWeek === 5) {
      return { dayNumber, type: 'rest', title: `Day ${dayNumber} • Rest Day`, exercises: [] };
    }
    // dayInWeek === 6: Test Day every 2 weeks (Day 14 & Day 28), else Rest Day
    if (dayNumber === 14 || dayNumber === 28) {
      return {
        dayNumber,
        type: 'test',
        title: `Day ${dayNumber} • Evaluasi Progres (Max Push-Ups)`,
        exercises: [pEx(`${prefix}-d${dayNumber}`, 1, 'max_push_ups', 1, 0, 0)],
      };
    }
    return { dayNumber, type: 'rest', title: `Day ${dayNumber} • Rest Day`, exercises: [] };
  });
}

export const PHASE_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'fase-00',
    title: 'Fase 00 • Mulai dari Nol (28 Hari)',
    subtitle: '3x/minggu (±30 menit) • Tanpa lompatan • Tes 2 Menit tiap 2 minggu',
    durationDays: 28,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 28 }, (_, i) => {
      const dayNumber = i + 1;
      const week = Math.floor(i / 7);
      const dayInWeek = i % 7;

      // 3x/week: Mon (0), Wed (2), Fri (4)
      if (dayInWeek === 0 || dayInWeek === 2 || dayInWeek === 4) {
        const repBoost = week; // gradual +1 rep per week
        return {
          dayNumber,
          type: 'workout',
          title: `Day ${dayNumber} • Full-Body Fondasi`,
          exercises: [
            pEx(`f0-d${dayNumber}`, 1, 'incline_push_ups', 2, 8 + repBoost, 60),
            pEx(`f0-d${dayNumber}`, 2, 'box_squats', 2, 10 + repBoost, 60),
            pEx(`f0-d${dayNumber}`, 3, 'table_rows', 2, 6 + repBoost, 90),
            pEx(`f0-d${dayNumber}`, 4, 'plank', 2, 20 + week * 5, 60),
          ],
        };
      }
      if (dayNumber === 14 || dayNumber === 28) {
        return {
          dayNumber,
          type: 'test',
          title: `Day ${dayNumber} • Evaluasi Tes 2 Menit`,
          exercises: [pEx(`f0-d${dayNumber}`, 1, 'max_push_ups', 1, 0, 0)],
        };
      }
      return {
        dayNumber,
        type: 'rest',
        title: `Day ${dayNumber} • Rest & Recovery`,
        exercises: [],
      };
    }),
  },
  {
    id: 'fase-01',
    title: 'Fase 01 • Beginner (28 Hari)',
    subtitle: '4x/minggu (Hari A–D) • Form, Planche Lean (+2s/minggu) & Wall Handstand',
    durationDays: 28,
    createdAt: '2026-12-14T00:00:00Z',
    days: build28DayABCDPhase('f1', (week, slot, dayNumber) => {
      const skillSec = Math.min(20, 10 + week * 2);
      const pushSets = week < 2 ? 2 : 3;

      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari A • Push + Planche`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'planche_lean', 3, skillSec, 60),
            pEx(`f1-d${dayNumber}`, 2, 'frog_stand', 3, skillSec, 60),
            pEx(`f1-d${dayNumber}`, 3, 'push_ups', pushSets, 8 + week * 2, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari B • Kaki`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'squats', 3, 12 + week * 2, 60),
            pEx(`f1-d${dayNumber}`, 2, 'lunges', 3, 8 + week, 60, true),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari C • Pull`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'table_rows', 3, 8 + week * 2, 75),
            pEx(`f1-d${dayNumber}`, 2, 'towel_rows', 2, 10 + week, 60),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Hari D • Skill & Core`,
        exercises: [
          pEx(`f1-d${dayNumber}`, 1, 'wall_handstand', 3, skillSec, 60),
          pEx(`f1-d${dayNumber}`, 2, 'plank', 3, 30 + week * 5, 45),
        ],
      };
    }),
  },
  {
    id: 'fase-02',
    title: 'Fase 02 • Early Intermediate (28 Hari)',
    subtitle: '4x/minggu (Hari A–D) • Pseudo Planche, Wall Handstand & L-Sit Dasar',
    durationDays: 28,
    createdAt: '2026-12-14T00:00:00Z',
    days: build28DayABCDPhase('f2', (week, slot, dayNumber) => {
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari A • Push Intensif`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'planche_lean', 3, 18 + week * 2, 60),
            pEx(`f2-d${dayNumber}`, 2, 'decline_push_ups', 3, 10 + week * 2, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari B • Kaki & L-Sit`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'squats', 4, 18 + week * 2, 60),
            pEx(`f2-d${dayNumber}`, 2, 'lunges', 3, 10 + week, 60, true),
            pEx(`f2-d${dayNumber}`, 3, 'tuck_l_sit', 3, 12 + week * 2, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari C • Pull Tanpa Bar`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'table_rows', 4, 12 + week, 75),
            pEx(`f2-d${dayNumber}`, 2, 'plank', 3, 40 + week * 5, 45),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Hari D • Handstand & Core`,
        exercises: [
          pEx(`f2-d${dayNumber}`, 1, 'wall_handstand', 4, 20 + week * 3, 60),
          pEx(`f2-d${dayNumber}`, 2, 'mountain_climbers', 3, 30 + week * 5, 45),
        ],
      };
    }),
  },
  {
    id: 'fase-03',
    title: 'Fase 03 • Intermediate (28 Hari)',
    subtitle: '4x/minggu (Hari A–D) • Pull-Up Bar, Tuck Planche & Front Lever',
    durationDays: 28,
    createdAt: '2026-12-14T00:00:00Z',
    days: build28DayABCDPhase('f3', (week, slot, dayNumber) => {
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari A • Tuck Planche & Push`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'tuck_planche', 4, 10 + week * 2, 90),
            pEx(`f3-d${dayNumber}`, 2, 'decline_push_ups', 4, 12 + week * 2, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari B • Kaki & L-Sit`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'lunges', 4, 12 + week * 2, 60, true),
            pEx(`f3-d${dayNumber}`, 2, 'tuck_l_sit', 4, 16 + week * 2, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari C • Pull-Up & Front Lever`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'pull_ups', 4, 6 + week, 90),
            pEx(`f3-d${dayNumber}`, 2, 'front_lever', 3, 10 + week * 2, 90),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Hari D • Handstand Skill`,
        exercises: [
          pEx(`f3-d${dayNumber}`, 1, 'wall_handstand', 4, 30 + week * 5, 60),
          pEx(`f3-d${dayNumber}`, 2, 'frog_stand', 3, 20 + week * 3, 60),
        ],
      };
    }),
  },
  {
    id: 'fase-04',
    title: 'Fase 04 • Advanced / Pro (28 Hari)',
    subtitle: '4x/minggu (Hari A–D) • Spesialisasi Skill (HSPU, Planche, Lever)',
    durationDays: 28,
    createdAt: '2026-12-14T00:00:00Z',
    days: build28DayABCDPhase('f4', (week, slot, dayNumber) => {
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari A • Planche & HSPU`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'tuck_planche', 4, 16 + week * 2, 90),
            pEx(`f4-d${dayNumber}`, 2, 'handstand_push_ups', 4, 5 + week, 90),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari B • Lower & Core Mastery`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'squats', 4, 22 + week * 2, 60),
            pEx(`f4-d${dayNumber}`, 2, 'tuck_l_sit', 4, 20 + week * 3, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Hari C • Pull & Front Lever`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'pull_ups', 4, 10 + week, 90),
            pEx(`f4-d${dayNumber}`, 2, 'front_lever', 4, 14 + week * 2, 90),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Hari D • Handstand Mastery`,
        exercises: [
          pEx(`f4-d${dayNumber}`, 1, 'wall_handstand', 4, 40 + week * 5, 60),
          pEx(`f4-d${dayNumber}`, 2, 'handstand_push_ups', 3, 6 + week, 90),
        ],
      };
    }),
  },
];
