import { describe, expect, it } from 'vitest';
import { addWeeks, formatWeek, startOfDay, startOfWeek } from './date-range';

describe('date-range', () => {
  it('starts the day at midnight', () => {
    expect(startOfDay(new Date(2026, 11, 3, 8, 15))).toEqual(new Date(2026, 11, 3));
  });

  it('starts the week on Monday', () => {
    expect(startOfWeek(new Date(2026, 11, 3, 8, 15))).toEqual(new Date(2026, 10, 30));
    expect(startOfWeek(new Date(2026, 11, 6, 23, 59))).toEqual(new Date(2026, 10, 30));
    expect(startOfWeek(new Date(2026, 11, 7))).toEqual(new Date(2026, 11, 7));
  });

  it('moves by whole weeks', () => {
    expect(addWeeks(new Date(2026, 10, 30), 1)).toEqual(new Date(2026, 11, 7));
    expect(addWeeks(new Date(2026, 10, 30), -1)).toEqual(new Date(2026, 10, 23));
  });

  it('formats a week as a Monday – Sunday range', () => {
    expect(formatWeek(new Date(2026, 10, 30))).toBe('30/11 – 06/12/2026');
  });
});
