import { describe, expect, it } from 'vitest';
import { computeBMI, recommendStartingPoint } from '@/lib/onboarding';

describe('Initial Body Setup & Starting Point Engine (TDD)', () => {
  it('computes BMI rounded to 1 decimal place', () => {
    expect(computeBMI(70, 175)).toBe(22.9);
    expect(computeBMI(95, 170)).toBe(32.9);
  });

  it('routes high BMI (>= 28) safely to Fase 00 with scaled-down target', () => {
    const rec = recommendStartingPoint({
      age: 32,
      weightKg: 95,
      heightCm: 170,
      gender: 'male',
    });
    expect(rec.bmi).toBe(32.9);
    expect(rec.recommendedPhaseId).toBe('fase-00');
    expect(rec.initialScaling).toBe(0.85);
  });

  it('routes age >= 45 safely to Fase 00 for joint adaptation', () => {
    const rec = recommendStartingPoint({
      age: 47,
      weightKg: 72,
      heightCm: 175,
      gender: 'male',
    });
    expect(rec.recommendedPhaseId).toBe('fase-00');
    expect(rec.initialScaling).toBe(0.9);
  });

  it('routes healthy young adult (< 45, BMI < 28) to Fase 01 with gender-adjusted baseline', () => {
    const male = recommendStartingPoint({
      age: 26,
      weightKg: 70,
      heightCm: 175,
      gender: 'male',
    });
    expect(male.recommendedPhaseId).toBe('fase-01');
    expect(male.initialScaling).toBe(1.0);

    const female = recommendStartingPoint({
      age: 26,
      weightKg: 56,
      heightCm: 162,
      gender: 'female',
    });
    expect(female.recommendedPhaseId).toBe('fase-01');
    expect(female.initialScaling).toBe(0.85);
  });
});
