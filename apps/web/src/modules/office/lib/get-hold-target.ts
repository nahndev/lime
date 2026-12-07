import {
  CHARACTER_RADIUS,
  HOLD_GAP,
  HOLD_LIFT,
  THROW_WINDUP_HEIGHT,
} from '../office.constants';

type Point = { x: number; y: number; z: number };

export const HoldPose = {
  FRONT: 'front',
  OVERHEAD: 'overhead',
} as const;

export type HoldPose = (typeof HoldPose)[keyof typeof HoldPose];

// Where a held object's origin (center of its footprint, on its bottom) goes: in front of the player along
// the aim, just clear of the capsule, or over the head while winding up a throw.
// `halfDepth`: the object's half size along its local Z, which is turned to the aim.
export function getHoldTarget(feet: Point, yaw: number, halfDepth: number, pose: HoldPose): Point {
  if (pose === HoldPose.OVERHEAD) {
    return { x: feet.x, y: feet.y + THROW_WINDUP_HEIGHT, z: feet.z };
  }

  const distance = CHARACTER_RADIUS + HOLD_GAP + halfDepth;
  return {
    x: feet.x + Math.sin(yaw) * distance,
    y: feet.y + HOLD_LIFT,
    z: feet.z + Math.cos(yaw) * distance,
  };
}
