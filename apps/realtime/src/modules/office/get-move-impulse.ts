import { CHARACTER_MAX_MOVE_FORCE, CHARACTER_MOVE_RESPONSE, CHARACTER_SPEED } from './office.constants.js';

type HorizontalVector = { x: number; z: number };

// Horizontal impulse for one physics step that steers the velocity towards the move direction with a
// capped force, so pushing heavy furniture slows the player down.
export function getMoveImpulse(
  direction: HorizontalVector,
  velocity: HorizontalVector,
  mass: number,
  timestep: number,
): HorizontalVector {
  const forceX = mass * CHARACTER_MOVE_RESPONSE * (direction.x * CHARACTER_SPEED - velocity.x);
  const forceZ = mass * CHARACTER_MOVE_RESPONSE * (direction.z * CHARACTER_SPEED - velocity.z);
  const scale = Math.min(1, CHARACTER_MAX_MOVE_FORCE / (Math.hypot(forceX, forceZ) || 1));

  return { x: forceX * scale * timestep, z: forceZ * scale * timestep };
}
