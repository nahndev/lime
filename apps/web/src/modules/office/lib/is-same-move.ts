import type { MoveMessage } from '../office.types';

// Below this (m, rad) a change is resting jitter, not worth sending.
const MOVE_EPSILON = 1e-3;

export function isSameMove(previous: MoveMessage | null, next: MoveMessage) {
  if (!previous) return false;
  return (
    previous.isMoving === next.isMoving &&
    previous.isJumping === next.isJumping &&
    Math.abs(previous.x - next.x) < MOVE_EPSILON &&
    Math.abs(previous.y - next.y) < MOVE_EPSILON &&
    Math.abs(previous.z - next.z) < MOVE_EPSILON &&
    Math.abs(previous.yaw - next.yaw) < MOVE_EPSILON
  );
}
