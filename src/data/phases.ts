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

export const PHASE_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'fase-00',
    title: 'Fase 00 • Mulai dari Nol',
    subtitle: '2–4 minggu • 3x/minggu (±30 menit) • Tanpa lompatan, ruang 2×1 m',
    durationDays: 12,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 12 }, (_, i) => {
      const dayNumber = i + 1;
      const isRest = dayNumber % 4 === 0;
      if (isRest) {
        return {
          dayNumber,
          type: 'rest',
          title: `Sesi ${dayNumber} • Rest & Tes 2 Menit (tiap 2 minggu)`,
          exercises: [],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Sesi ${dayNumber} • Full-Body Fondasi`,
        exercises: [
          pEx(`f0-d${dayNumber}`, 1, 'incline_push_ups', 2, 10, 60),
          pEx(`f0-d${dayNumber}`, 2, 'box_squats', 2, 12, 60),
          pEx(`f0-d${dayNumber}`, 3, 'table_rows', 2, 8, 90),
          pEx(`f0-d${dayNumber}`, 4, 'plank', 2, 25, 60),
        ],
      };
    }),
  },
  {
    id: 'fase-01',
    title: 'Fase 01 • Beginner (Hari A–D)',
    subtitle: '±6 minggu • 4x/minggu • Fondasi, Form, Planche Lean & Wall Handstand',
    durationDays: 16,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 16 }, (_, i) => {
      const dayNumber = i + 1;
      const week = Math.floor(i / 4);
      const slot = i % 4; // 0:A, 1:B, 2:C, 3:D
      const skillSec = Math.min(20, 10 + week * 2);

      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari A (Push + Planche)`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'planche_lean', 3, skillSec, 60),
            pEx(`f1-d${dayNumber}`, 2, 'frog_stand', 3, skillSec, 60),
            pEx(`f1-d${dayNumber}`, 3, 'push_ups', week === 0 ? 2 : 3, 10, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari B (Kaki)`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'squats', 3, 15, 60),
            pEx(`f1-d${dayNumber}`, 2, 'lunges', 3, 10, 60, true),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari C (Pull)`,
          exercises: [
            pEx(`f1-d${dayNumber}`, 1, 'table_rows', 3, 10, 75),
            pEx(`f1-d${dayNumber}`, 2, 'towel_rows', 2, 12, 60),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Minggu ${week + 1} • Hari D (Skill & Core)`,
        exercises: [
          pEx(`f1-d${dayNumber}`, 1, 'wall_handstand', 3, skillSec, 60),
          pEx(`f1-d${dayNumber}`, 2, 'plank', 3, 30 + week * 5, 45),
        ],
      };
    }),
  },
  {
    id: 'fase-02',
    title: 'Fase 02 • Early Intermediate',
    subtitle: '±8 minggu • 4x/minggu • Pseudo Planche, Wall Handstand & L-Sit Dasar',
    durationDays: 16,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 16 }, (_, i) => {
      const dayNumber = i + 1;
      const week = Math.floor(i / 4);
      const slot = i % 4;
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari A (Push Intensif)`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'planche_lean', 3, 20, 60),
            pEx(`f2-d${dayNumber}`, 2, 'decline_push_ups', 3, 12, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari B (Kaki & L-Sit)`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'squats', 4, 20, 60),
            pEx(`f2-d${dayNumber}`, 2, 'lunges', 3, 12, 60, true),
            pEx(`f2-d${dayNumber}`, 3, 'tuck_l_sit', 3, 15, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari C (Pull Tanpa Bar)`,
          exercises: [
            pEx(`f2-d${dayNumber}`, 1, 'table_rows', 4, 15, 75),
            pEx(`f2-d${dayNumber}`, 2, 'plank', 3, 45, 45),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Minggu ${week + 1} • Hari D (Handstand & Core)`,
        exercises: [
          pEx(`f2-d${dayNumber}`, 1, 'wall_handstand', 4, 25, 60),
          pEx(`f2-d${dayNumber}`, 2, 'mountain_climbers', 3, 35, 45),
        ],
      };
    }),
  },
  {
    id: 'fase-03',
    title: 'Fase 03 • Intermediate (+ Pull-Up Bar)',
    subtitle: '±14 minggu • 4x/minggu • Pull-Up, Tuck Planche, Front Lever & Handstand',
    durationDays: 16,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 16 }, (_, i) => {
      const dayNumber = i + 1;
      const week = Math.floor(i / 4);
      const slot = i % 4;
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari A (Tuck Planche & Push)`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'tuck_planche', 4, 12, 90),
            pEx(`f3-d${dayNumber}`, 2, 'decline_push_ups', 4, 15, 60),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari B (Kaki & L-Sit)`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'lunges', 4, 15, 60, true),
            pEx(`f3-d${dayNumber}`, 2, 'tuck_l_sit', 4, 20, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari C (Pull-Up & Front Lever)`,
          exercises: [
            pEx(`f3-d${dayNumber}`, 1, 'pull_ups', 4, 8, 90),
            pEx(`f3-d${dayNumber}`, 2, 'front_lever', 3, 12, 90),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Minggu ${week + 1} • Hari D (Handstand Skill)`,
        exercises: [
          pEx(`f3-d${dayNumber}`, 1, 'wall_handstand', 4, 35, 60),
          pEx(`f3-d${dayNumber}`, 2, 'frog_stand', 3, 25, 60),
        ],
      };
    }),
  },
  {
    id: 'fase-04',
    title: 'Fase 04 • Advanced / Pro',
    subtitle: 'Ongoing • 4x/minggu • Spesialisasi Skill Lanjutan (HSPU, Planche, Lever)',
    durationDays: 16,
    createdAt: '2026-12-14T00:00:00Z',
    days: Array.from({ length: 16 }, (_, i) => {
      const dayNumber = i + 1;
      const week = Math.floor(i / 4);
      const slot = i % 4;
      if (slot === 0) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari A (Planche & HSPU)`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'tuck_planche', 4, 20, 90),
            pEx(`f4-d${dayNumber}`, 2, 'handstand_push_ups', 4, 6, 90),
          ],
        };
      }
      if (slot === 1) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari B (Lower & Core Mastery)`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'squats', 4, 25, 60),
            pEx(`f4-d${dayNumber}`, 2, 'tuck_l_sit', 4, 25, 60),
          ],
        };
      }
      if (slot === 2) {
        return {
          dayNumber,
          type: 'workout',
          title: `Minggu ${week + 1} • Hari C (Pull & Front Lever)`,
          exercises: [
            pEx(`f4-d${dayNumber}`, 1, 'pull_ups', 4, 12, 90),
            pEx(`f4-d${dayNumber}`, 2, 'front_lever', 4, 18, 90),
          ],
        };
      }
      return {
        dayNumber,
        type: 'workout',
        title: `Minggu ${week + 1} • Hari D (Handstand Mastery)`,
        exercises: [
          pEx(`f4-d${dayNumber}`, 1, 'wall_handstand', 4, 45, 60),
          pEx(`f4-d${dayNumber}`, 2, 'handstand_push_ups', 3, 8, 90),
        ],
      };
    }),
  },
];
