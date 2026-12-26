import { describe, expect, it } from 'vitest';
import { findDSTTransitions, formatDSTChange, generateMarks } from './marks';

const HOUR = 3_600_000;
const utc = (s: string) => Date.parse(s);

describe('findDSTTransitions', () => {
  it('finds both European transitions in 2026', () => {
    const t = findDSTTransitions(utc('2026-01-01T00:00Z'), utc('2026-12-31T00:00Z'), 'Europe/Amsterdam');
    expect(t).toEqual([
      { epochMs: utc('2026-03-29T01:00Z'), offsetChangeSecs: 3600 },
      { epochMs: utc('2026-10-25T01:00Z'), offsetChangeSecs: -3600 },
    ]);
  });

  it('handles half-hour shifts (Lord Howe)', () => {
    const t = findDSTTransitions(utc('2026-01-01T00:00Z'), utc('2026-12-31T00:00Z'), 'Australia/Lord_Howe');
    expect(t.map(x => x.offsetChangeSecs)).toEqual([-1800, 1800]);
  });

  it('returns nothing for zones without DST', () => {
    expect(findDSTTransitions(utc('2026-01-01T00:00Z'), utc('2026-12-31T00:00Z'), 'Asia/Tokyo')).toEqual([]);
  });
});

describe('formatDSTChange', () => {
  it('uses hours when whole, minutes otherwise', () => {
    expect(formatDSTChange(3600)).toBe('+1h');
    expect(formatDSTChange(-3600)).toBe('\u22121h');
    expect(formatDSTChange(1800)).toBe('+30m');
  });
});

describe('generateMarks', () => {
  it('emits one mark per hour with a day label at midnight', () => {
    const marks = generateMarks(utc('2026-12-26T22:00Z'), utc('2026-12-27T02:00Z'), 'UTC');
    expect(marks.map(m => m.text)).toEqual(['23:00', '00:00', '01:00', '02:00']);
    expect(marks.map(m => m.time)).toEqual([1, 2, 3, 4].map(h => utc('2026-12-26T22:00Z') + h * HOUR));
    expect(marks[1].additional).toBe('Dec 27');
    expect(marks.filter(m => m.additional).length).toBe(1);
  });

  it('skips the missing local hour on spring-forward', () => {
    const marks = generateMarks(utc('2026-03-29T00:00Z'), utc('2026-03-29T02:00Z'), 'Europe/Amsterdam');
    expect(marks.map(m => m.text)).toEqual(['03:00', '04:00']);
  });
});
