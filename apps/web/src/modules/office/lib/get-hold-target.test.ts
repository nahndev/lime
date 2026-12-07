import { describe, expect, it } from 'vitest';
import {
  CHARACTER_RADIUS,
  HOLD_GAP,
  HOLD_LIFT,
  THROW_WINDUP_HEIGHT,
} from '../office.constants';
import { getHoldTarget, HoldPose } from './get-hold-target';

const FEET = { x: 1, y: 0, z: 2 };

describe('getHoldTarget', () => {
  it('holds in front along the aim, clear of the capsule', () => {
    const target = getHoldTarget(FEET, 0, 0.2, HoldPose.FRONT);
    expect(target.x).toBeCloseTo(1);
    expect(target.y).toBe(HOLD_LIFT);
    expect(target.z).toBeCloseTo(2 + CHARACTER_RADIUS + HOLD_GAP + 0.2);
  });

  it('keeps deeper objects further away', () => {
    const chair = getHoldTarget(FEET, Math.PI / 2, 0.2, HoldPose.FRONT);
    const table = getHoldTarget(FEET, Math.PI / 2, 0.6, HoldPose.FRONT);
    expect(table.x - chair.x).toBeCloseTo(0.4);
    expect(table.z).toBeCloseTo(2);
  });

  it('lifts over the head to wind up a throw', () => {
    expect(getHoldTarget(FEET, 1, 0.6, HoldPose.OVERHEAD)).toEqual({
      x: 1,
      y: THROW_WINDUP_HEIGHT,
      z: 2,
    });
  });
});
