import { describe, expect, it } from 'vitest';
import {
  CHARACTER_MAX_MOVE_FORCE,
  CHARACTER_MOVE_RESPONSE,
  CHARACTER_SPEED,
} from '../office.constants';
import { getMoveImpulse } from './get-move-impulse';

const TIMESTEP = 1 / 60;

describe('getMoveImpulse', () => {
  it('does nothing at the target velocity', () => {
    const impulse = getMoveImpulse({ x: 1, z: 0 }, { x: CHARACTER_SPEED, z: 0 }, 60, TIMESTEP);
    expect(impulse.x).toBeCloseTo(0);
    expect(impulse.z).toBeCloseTo(0);
  });

  it('steers towards the target velocity in proportion to the error', () => {
    const mass = 1;
    const impulse = getMoveImpulse({ x: 0, z: -1 }, { x: 0, z: 0 }, mass, TIMESTEP);
    expect(impulse.z).toBeCloseTo(-mass * CHARACTER_MOVE_RESPONSE * CHARACTER_SPEED * TIMESTEP);
  });

  it('caps the force', () => {
    const impulse = getMoveImpulse({ x: 1, z: 0 }, { x: -CHARACTER_SPEED, z: 0 }, 1000, TIMESTEP);
    expect(Math.hypot(impulse.x, impulse.z)).toBeCloseTo(CHARACTER_MAX_MOVE_FORCE * TIMESTEP);
  });

  it('brakes when no key is pressed', () => {
    expect(getMoveImpulse({ x: 0, z: 0 }, { x: 1, z: 0 }, 60, TIMESTEP).x).toBeLessThan(0);
  });
});
