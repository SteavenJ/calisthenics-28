import { describe, expect, it } from 'vitest';
import { compute2DPose, repTempo } from '@/lib/animationPose';

describe('Fluid Biomechanical Animation Kinematics (TDD)', () => {
  it('repTempo produces smooth bounded [0, 1] curve with pause at bottom', () => {
    const samples = Array.from({ length: 20 }, (_, i) => repTempo(i * 0.15));
    samples.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    });
    // Start of cycle is 0 (top/extended), mid-cycle reaches ~1 (bottom/flexed)
    expect(repTempo(0)).toBeCloseTo(0, 2);
    expect(repTempo(1.25)).toBeGreaterThan(0.9);
  });

  it('compute2DPose keeps push-up hands and feet planted while bending elbow', () => {
    const top = compute2DPose('push_up', 0);
    const bottom = compute2DPose('push_up', 1);

    // Hands & feet remain anchored on the floor (y = 174)
    expect(top.wrist.y).toBe(174);
    expect(bottom.wrist.y).toBe(174);
    expect(top.ankle.y).toBe(174);
    expect(bottom.ankle.y).toBe(174);

    // Chest/shoulder lowers and elbow bends outward/backward at bottom
    expect(bottom.shoulder.y).toBeGreaterThan(top.shoulder.y);
    expect(bottom.elbow.x).toBeLessThan(top.elbow.x);
  });

  it('compute2DPose keeps squat ankles planted while hips hinge down', () => {
    const standing = compute2DPose('squat', 0);
    const bottom = compute2DPose('squat', 1);

    expect(standing.ankle.y).toBe(174);
    expect(bottom.ankle.y).toBe(174);
    expect(bottom.hip.y).toBeGreaterThan(standing.hip.y);
    expect(bottom.knee.x).toBeLessThan(standing.knee.x);
  });
});
