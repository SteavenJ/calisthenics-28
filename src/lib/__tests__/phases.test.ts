import { describe, expect, it } from 'vitest';
import {
  evaluatePlacementTest,
  getExpressDay,
  PHASE_PROGRAMS,
} from '@/data/phases';

describe('Fase 00 - Fase 04 Progression System (TDD)', () => {
  it('provides all 5 phase programs from fase-00 to fase-04', () => {
    const ids = PHASE_PROGRAMS.map((p) => p.id);
    expect(ids).toEqual(['fase-00', 'fase-01', 'fase-02', 'fase-03', 'fase-04']);
  });

  it('evaluates Tes 2 Menit correctly for Fase 00 vs Fase 01+', () => {
    // Fails if incline push-ups < 10 or plank < 30s or box squats < 15
    const failPush = evaluatePlacementTest({
      inclinePushUps: 8,
      plankSeconds: 30,
      boxSquats: 15,
      hasJointSensitivity: false,
      cleanPullUps: 0,
    });
    expect(failPush.recommendedPhaseId).toBe('fase-00');

    // Joint sensitivity routes to Fase 00 even if test numbers pass
    const jointSensitive = evaluatePlacementTest({
      inclinePushUps: 12,
      plankSeconds: 40,
      boxSquats: 20,
      hasJointSensitivity: true,
      cleanPullUps: 0,
    });
    expect(jointSensitive.recommendedPhaseId).toBe('fase-00');

    // Passes all criteria -> Fase 01
    const passAll = evaluatePlacementTest({
      inclinePushUps: 10,
      plankSeconds: 30,
      boxSquats: 15,
      hasJointSensitivity: false,
      cleanPullUps: 0,
    });
    expect(passAll.recommendedPhaseId).toBe('fase-01');

    // Already able to do >= 3 clean pull-ups -> notes Pull track ready for Fase 03
    const pullReady = evaluatePlacementTest({
      inclinePushUps: 15,
      plankSeconds: 45,
      boxSquats: 20,
      hasJointSensitivity: false,
      cleanPullUps: 4,
    });
    expect(pullReady.recommendedPhaseId).toBe('fase-01');
    expect(pullReady.pullTrackReadyFase03).toBe(true);
  });

  it('generates a 30-minute Express version of any workout day', () => {
    const fase1 = PHASE_PROGRAMS.find((p) => p.id === 'fase-01')!;
    const dayA = fase1.days[0];
    const express = getExpressDay(dayA);

    expect(express.title).toContain('Express 30m');
    expect(express.exercises.length).toBeGreaterThan(0);
    express.exercises.forEach((ex, idx) => {
      const orig = dayA.exercises[idx];
      expect(ex.sets).toBeLessThanOrEqual(orig.sets);
      expect(ex.sets).toBeGreaterThanOrEqual(1);
      expect(ex.restSeconds).toBeLessThanOrEqual(45);
    });
  });
});
