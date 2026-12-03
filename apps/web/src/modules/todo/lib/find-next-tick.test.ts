import { describe, expect, it } from 'vitest';
import { findNextTick } from './find-next-tick';

const now = new Date(2026, 11, 3, 11, 40);

describe('findNextTick', () => {
  it('returns the soonest upcoming time', () => {
    const times = [new Date(2026, 11, 3, 13, 0), new Date(2026, 11, 3, 12, 0)];
    expect(findNextTick(times, now)).toEqual(new Date(2026, 11, 3, 12, 0));
  });

  it('ignores past times and the current instant', () => {
    expect(findNextTick([new Date(2026, 11, 3, 9, 0), now], now)).toEqual(new Date(2026, 11, 4));
  });

  it('falls back to the next midnight', () => {
    expect(findNextTick([], now)).toEqual(new Date(2026, 11, 4));
    expect(findNextTick([new Date(2026, 11, 5, 9, 0)], now)).toEqual(new Date(2026, 11, 4));
  });
});
