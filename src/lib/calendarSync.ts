import { EXERCISE_CATALOG } from '@/data/calisthenics28';
import { WorkoutLog, WorkoutProgram } from '@/types/workout';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function parseUtcDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function formatUtcIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface DayDateInfo {
  isoDate: string;
  shortDate: string;
  weekday: string;
}

export function getDayDateInfo(startDateIso: string, dayNumber: number): DayDateInfo {
  const base = parseUtcDate(startDateIso);
  base.setUTCDate(base.getUTCDate() + (dayNumber - 1));
  return {
    isoDate: formatUtcIso(base),
    shortDate: `${base.getUTCDate()} ${MONTHS_ID[base.getUTCMonth()]}`,
    weekday: DAYS_ID[base.getUTCDay()],
  };
}

export interface CalendarStatus {
  status: 'upcoming' | 'active' | 'completed';
  daysUntilStart: number;
  activeDayNumber: number;
}

export function getCalendarStatus(
  startDateIso: string,
  todayIso: string,
  durationDays: number
): CalendarStatus {
  const start = parseUtcDate(startDateIso).getTime();
  const today = parseUtcDate(todayIso).getTime();
  const diffDays = Math.round((today - start) / 86_400_000);

  if (diffDays < 0) {
    return {
      status: 'upcoming',
      daysUntilStart: Math.abs(diffDays),
      activeDayNumber: 1,
    };
  }

  if (diffDays >= durationDays) {
    return {
      status: 'completed',
      daysUntilStart: 0,
      activeDayNumber: durationDays,
    };
  }

  return {
    status: 'active',
    daysUntilStart: 0,
    activeDayNumber: diffDays + 1,
  };
}

/**
 * Returns dayNumbers (< activeDayNumber) that are workout/test days
 * with no recorded log yet for the active program.
 */
export function detectMissedDays(
  program: WorkoutProgram,
  logs: WorkoutLog[],
  startDateIso: string,
  todayIso: string
): number[] {
  const { status, activeDayNumber } = getCalendarStatus(
    startDateIso,
    todayIso,
    program.durationDays
  );
  if (status === 'upcoming') return [];

  const cutoff = status === 'completed' ? program.durationDays + 1 : activeDayNumber;
  const loggedDays = new Set(
    logs.filter((l) => l.programId === program.id).map((l) => l.dayNumber)
  );

  return program.days
    .filter(
      (d) =>
        d.dayNumber < cutoff &&
        d.type !== 'rest' &&
        !loggedDays.has(d.dayNumber)
    )
    .map((d) => d.dayNumber);
}

function sanitizeIcsText(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/[;,\\]/g, (m) => `\\${m}`).trim();
}

/**
 * Generates an RFC 5545 iCalendar (.ics) string for Google/Apple Calendar import.
 */
export function generateICS(program: WorkoutProgram, startDateIso: string): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calisthenics 28//Calendar Sync//ID',
    'CALSCALE:GREGORIAN',
  ];

  program.days.forEach((day) => {
    const info = getDayDateInfo(startDateIso, day.dayNumber);
    const dtStart = info.isoDate.replace(/-/g, '');
    const nextInfo = getDayDateInfo(startDateIso, day.dayNumber + 1);
    const dtEnd = nextInfo.isoDate.replace(/-/g, '');

    const summary = sanitizeIcsText(`Calisthenics D${day.dayNumber}: ${day.title}`);
    const descRaw =
      day.type === 'rest'
        ? 'Rest & Recovery Day'
        : day.exercises
            .map((e) => {
              const name = EXERCISE_CATALOG[e.exerciseKey]?.name ?? e.exerciseKey;
              return e.target > 0 ? `${name} (${e.sets}x${e.target})` : name;
            })
            .join(', ');
    const desc = sanitizeIcsText(descRaw);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${program.id}-d${day.dayNumber}@calisthenics28`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
