import { describe, expect, it } from 'vitest';
import { CHAIR_THROW_LIFT, CHAIR_THROW_SPEED, CHAIR_THROW_SPIN } from '../office.constants';
import { getThrowVelocity } from './get-throw-velocity';

describe('getThrowVelocity', () => {
  it('throws along the move direction with lift', () => {
    expect(getThrowVelocity({ x: 0, z: -1 }).linear).toEqual({
      x: 0,
      y: CHAIR_THROW_LIFT,
      z: -CHAIR_THROW_SPEED,
    });
  });

  it('spins around the horizontal axis perpendicular to the direction', () => {
    const right = getThrowVelocity({ x: 1, z: 0 }).angular;
    expect([right.x, right.y, right.z]).toEqual([0, 0, -CHAIR_THROW_SPIN]);

    const forward = getThrowVelocity({ x: 0, z: -1 }).angular;
    expect(forward.x).toBe(-CHAIR_THROW_SPIN);
    expect(Math.abs(forward.z)).toBe(0);
  });
});
