import { describe, expect, it } from 'vitest';
import { formatTzName, formatTzOffset, instantToHHMM, numberToPaddedString, splitTZComponents } from './utils';

describe('utils', () => {
  it('pads numbers', () => {
    expect(numberToPaddedString(5)).toBe('05');
    expect(numberToPaddedString(12)).toBe('12');
    expect(numberToPaddedString(7, 3)).toBe('007');
  });

  it('formats HH:MM', () => {
    expect(instantToHHMM({ hour: 9, minute: 5 })).toBe('09:05');
  });

  it('formats fractional offsets', () => {
    expect(formatTzOffset(0)).toBe('+00:00');
    expect(formatTzOffset(5.5)).toBe('+05:30');
    expect(formatTzOffset(5.75)).toBe('+05:45');
    expect(formatTzOffset(-3.5)).toBe('-03:30');
    expect(formatTzOffset(-8)).toBe('-08:00');
  });

  it('formats and splits zone names', () => {
    expect(formatTzName('America/New_York')).toBe('America/New York');
    expect(splitTZComponents('America/Argentina/Buenos_Aires')).toEqual(['America / Argentina', 'Buenos Aires']);
    expect(splitTZComponents('UTC')).toEqual(['', 'UTC']);
  });
});
