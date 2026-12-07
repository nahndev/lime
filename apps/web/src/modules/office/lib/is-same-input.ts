import type { InputMessage } from '../office.types';

// Below this (rad) an aim change is not worth sending.
const YAW_EPSILON = 1e-3;

export function isSameInput(previous: InputMessage | null, next: InputMessage) {
  if (!previous) return false;
  return (
    previous.x === next.x && previous.z === next.z && Math.abs(previous.yaw - next.yaw) < YAW_EPSILON
  );
}
