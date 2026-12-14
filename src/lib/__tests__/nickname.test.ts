import { describe, expect, it } from 'vitest';
import { generateDefaultCallsign, sanitizeNickname } from '@/lib/storage';

describe('Operative Nickname Onboarding (TDD)', () => {
  it('generates a unique-looking Operative #XXXX default callsign', () => {
    const c1 = generateDefaultCallsign();
    expect(c1).toMatch(/^Operative #\d{4}$/);
  });

  it('sanitizes and truncates nicknames safely', () => {
    expect(sanitizeNickname('  Steaven  ')).toBe('Steaven');
    expect(sanitizeNickname('')).toMatch(/^Operative #\d{4}$/);
    expect(sanitizeNickname('A'.repeat(60)).length).toBe(40);
  });
});
