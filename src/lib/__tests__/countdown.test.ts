import { describe, expect, it } from 'vitest';
import { getCountdownParts } from '@/lib/countdown';

describe('Countdown Page Math (TDD)', () => {
  it('computes exact days, hours, minutes, seconds remaining until 2027-01-01T00:00:00+08:00', () => {
    const target = '2027-01-01T00:00:00+08:00';
    // 2 days, 3 hours, 4 minutes, 5 seconds before launch
    const targetMs = new Date(target).getTime();
    const offsetMs = ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000;
    const parts = getCountdownParts(target, targetMs - offsetMs);

    expect(parts).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isLaunched: false,
    });
  });

  it('returns zeros and isLaunched=true when current time reaches or passes launch', () => {
    const target = '2027-01-01T00:00:00+08:00';
    const targetMs = new Date(target).getTime();
    const parts = getCountdownParts(target, targetMs + 5000);

    expect(parts).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isLaunched: true,
    });
  });
});
