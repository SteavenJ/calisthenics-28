import { describe, expect, it } from 'vitest';
import { CALISTHENICS_28_PROGRAM } from '@/data/calisthenics28';
import {
  detectMissedDays,
  generateICS,
  getCalendarStatus,
  getDayDateInfo,
} from '@/lib/calendarSync';

describe('Real-World Calendar Sync (2027-01-01) (TDD)', () => {
  it('maps Day 1..28 to exact real-world dates starting 2027-01-01', () => {
    const d1 = getDayDateInfo('2027-01-01', 1);
    expect(d1.isoDate).toBe('2027-01-01');
    expect(d1.shortDate).toBe('1 Jan');

    const d28 = getDayDateInfo('2027-01-01', 28);
    expect(d28.isoDate).toBe('2027-01-28');
    expect(d28.shortDate).toBe('28 Jan');
  });

  it('computes upcoming countdown, active day, and completed status', () => {
    const upcoming = getCalendarStatus('2027-01-01', '2026-12-14', 28);
    expect(upcoming.status).toBe('upcoming');
    expect(upcoming.daysUntilStart).toBe(18);
    expect(upcoming.activeDayNumber).toBe(1);

    const active = getCalendarStatus('2027-01-01', '2027-01-05', 28);
    expect(active.status).toBe('active');
    expect(active.daysUntilStart).toBe(0);
    expect(active.activeDayNumber).toBe(5);

    const finished = getCalendarStatus('2027-01-01', '2027-02-01', 28);
    expect(finished.status).toBe('completed');
    expect(finished.activeDayNumber).toBe(28);
  });

  it('detects unlogged workout days prior to activeDayNumber as missed', () => {
    // On 2027-01-05 (Day 5), Day 1, 2, 3 are workouts and Day 4 is rest.
    // If Day 1 is completed and Day 2 & 3 have no logs, Day 2 & 3 are missed.
    const logs = [
      {
        id: 'l1',
        programId: CALISTHENICS_28_PROGRAM.id,
        dayNumber: 1,
        completedAt: '2027-01-01T10:00:00Z',
        completionRatio: 1,
        scalingUsed: 1,
        xpEarned: 110,
        results: [],
        status: 'completed' as const,
      },
    ];

    const missed = detectMissedDays(
      CALISTHENICS_28_PROGRAM,
      logs,
      '2027-01-01',
      '2027-01-05'
    );
    expect(missed).toEqual([2, 3]);
  });

  it('generates valid iCalendar (.ics) with 28 events starting 20270101', () => {
    const ics = generateICS(CALISTHENICS_28_PROGRAM, '2027-01-01');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270101');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270128');
    const eventCount = (ics.match(/BEGIN:VEVENT/g) || []).length;
    expect(eventCount).toBe(28);
  });

  it('sanitizes CR/LF characters in program title to prevent ICS injection', () => {
    const malicious = {
      ...CALISTHENICS_28_PROGRAM,
      title: 'Test\r\nSUMMARY:Injected\nEND:VEVENT',
    };
    const ics = generateICS(malicious, '2027-01-01');
    expect(ics).not.toContain('SUMMARY:Injected');
  });
});
