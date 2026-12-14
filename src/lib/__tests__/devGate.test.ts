import { describe, expect, it } from 'vitest';
import { shouldShowCountdown } from '@/lib/devGate';

describe('GitHub Pages Countdown vs Dev Gate (TDD)', () => {
  const launchIso = '2027-01-01T00:00:00+08:00';
  const beforeLaunchMs = new Date('2026-12-14T15:00:00+08:00').getTime();
  const afterLaunchMs = new Date('2027-01-01T00:00:05+08:00').getTime();

  it('allows full dashboard on localhost even before launch', () => {
    expect(
      shouldShowCountdown({
        hostname: 'localhost',
        hasDevSession: false,
        launchIso,
        nowMs: beforeLaunchMs,
      })
    ).toBe(false);

    expect(
      shouldShowCountdown({
        hostname: '127.0.0.1',
        hasDevSession: false,
        launchIso,
        nowMs: beforeLaunchMs,
      })
    ).toBe(false);
  });

  it('shows CountdownPage to regular users on GitHub Pages before 2027-01-01', () => {
    expect(
      shouldShowCountdown({
        hostname: 'steavenj.github.io',
        hasDevSession: false,
        launchIso,
        nowMs: beforeLaunchMs,
      })
    ).toBe(true);
  });

  it('allows Dev session on GitHub Pages and opens for everyone on 2027-01-01', () => {
    expect(
      shouldShowCountdown({
        hostname: 'steavenj.github.io',
        hasDevSession: true,
        launchIso,
        nowMs: beforeLaunchMs,
      })
    ).toBe(false);

    expect(
      shouldShowCountdown({
        hostname: 'steavenj.github.io',
        hasDevSession: false,
        launchIso,
        nowMs: afterLaunchMs,
      })
    ).toBe(false);
  });
});
