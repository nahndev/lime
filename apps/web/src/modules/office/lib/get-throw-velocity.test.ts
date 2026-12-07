import { describe, expect, it } from 'vitest';
import {
  THROW_FULL_SPEED_MASS,
  THROW_LIFT,
  THROW_SPEED,
  THROW_SPIN,
} from '../office.constants';
import { getThrowVelocity } from './get-throw-velocity';

describe('getThrowVelocity', () => {
  it('throws along the direction with lift', () => {
    expect(getThrowVelocity({ x: 0, z: -1 }, THROW_FULL_SPEED_MASS).linear).toEqual({
      x: 0,
      y: THROW_LIFT,
      z: -THROW_SPEED,
    });
  });

  it('spins around the horizontal axis perpendicular to the direction', () => {
    const right = getThrowVelocity({ x: 1, z: 0 }, THROW_FULL_SPEED_MASS).angular;
    expect([right.x, right.y, right.z]).toEqual([0, 0, -THROW_SPIN]);

    const forward = getThrowVelocity({ x: 0, z: -1 }, THROW_FULL_SPEED_MASS).angular;
    expect(forward.x).toBe(-THROW_SPIN);
    expect(Math.abs(forward.z)).toBe(0);
  });

  it('gives light things the full velocity', () => {
    expect(getThrowVelocity({ x: 1, z: 0 }, 1).linear.x).toBe(THROW_SPEED);
  });

  it('slows heavier things in proportion to their mass', () => {
    const { linear } = getThrowVelocity({ x: 1, z: 0 }, THROW_FULL_SPEED_MASS * 2);
    expect(linear.x).toBeCloseTo(THROW_SPEED / 2);
    expect(linear.y).toBeCloseTo(THROW_LIFT / 2);
  });
});
