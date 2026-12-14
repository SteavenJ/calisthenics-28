import { describe, expect, it } from 'vitest';
import { EXERCISE_CATALOG } from '@/data/calisthenics28';
import { getIllustrationConfig } from '@/data/illustrationMeta';
import { ExerciseKey } from '@/types/workout';

describe('Exercise Illustration 2D/3D Coverage (TDD)', () => {
  it('provides valid 2D/3D pose config and motion label for every exercise in catalog', () => {
    const allKeys = Object.keys(EXERCISE_CATALOG) as ExerciseKey[];
    expect(allKeys.length).toBeGreaterThanOrEqual(19);

    allKeys.forEach((key) => {
      const cfg = getIllustrationConfig(key);
      expect(cfg.poseGroup).toBeTruthy();
      expect(cfg.motionLabel.length).toBeGreaterThan(0);
    });
  });
});
