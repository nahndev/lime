import { describe, expect, it } from 'vitest';
import { fromYaw, slerp } from './quaternion.js';

describe('slerp', () => {
  it('returns the ends at t = 0 and t = 1', () => {
    const a = fromYaw(0);
    const b = fromYaw(Math.PI / 2);
    expect(slerp(a, b, 0).y).toBeCloseTo(a.y);
    expect(slerp(a, b, 1).y).toBeCloseTo(b.y);
  });

  it('turns half way at t = 0.5', () => {
    const half = slerp(fromYaw(0), fromYaw(Math.PI / 2), 0.5);
    expect(half.y).toBeCloseTo(fromYaw(Math.PI / 4).y);
    expect(half.w).toBeCloseTo(fromYaw(Math.PI / 4).w);
  });

  it('takes the shortest arc', () => {
    const half = slerp(fromYaw(0.1), fromYaw(2 * Math.PI - 0.1), 0.5);
    expect(Math.abs(half.y)).toBeCloseTo(0);
  });
});
