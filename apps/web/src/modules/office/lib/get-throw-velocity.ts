import { CHAIR_THROW_LIFT, CHAIR_THROW_SPEED, CHAIR_THROW_SPIN } from '../office.constants';
import type { MoveDirection } from './get-move-direction';

type Vector = { x: number; y: number; z: number };

// Flies along the move direction with some lift and tumbles forward (spin axis = up × direction).
export function getThrowVelocity(direction: MoveDirection): { linear: Vector; angular: Vector } {
  return {
    linear: {
      x: direction.x * CHAIR_THROW_SPEED,
      y: CHAIR_THROW_LIFT,
      z: direction.z * CHAIR_THROW_SPEED,
    },
    angular: { x: direction.z * CHAIR_THROW_SPIN, y: 0, z: -direction.x * CHAIR_THROW_SPIN },
  };
}
