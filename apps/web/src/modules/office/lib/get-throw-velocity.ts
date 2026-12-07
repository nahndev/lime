import {
  THROW_FULL_SPEED_MASS,
  THROW_LIFT,
  THROW_SPEED,
  THROW_SPIN,
} from '../office.constants';
import type { MoveDirection } from './get-move-direction';

type Vector = { x: number; y: number; z: number };

// Flies along the direction with some lift and tumbles forward (spin axis = up × direction);
// heavier than THROW_FULL_SPEED_MASS, everything slows down in proportion to the mass.
export function getThrowVelocity(
  direction: MoveDirection,
  mass: number,
): { linear: Vector; angular: Vector } {
  const scale = Math.min(1, THROW_FULL_SPEED_MASS / mass);
  const speed = THROW_SPEED * scale;
  const spin = THROW_SPIN * scale;

  return {
    linear: { x: direction.x * speed, y: THROW_LIFT * scale, z: direction.z * speed },
    angular: { x: direction.z * spin, y: 0, z: -direction.x * spin },
  };
}
