import { MoveKey } from '../office.constants';

export type MoveDirection = { x: number; z: number };

const isAnyPressed = (pressedKeys: ReadonlySet<string>, keys: readonly string[]) =>
  keys.some((key) => pressedKeys.has(key));

// Unit vector on the XZ plane; forward is -Z (away from the camera).
export function getMoveDirection(pressedKeys: ReadonlySet<string>): MoveDirection {
  const x =
    Number(isAnyPressed(pressedKeys, MoveKey.RIGHT)) - Number(isAnyPressed(pressedKeys, MoveKey.LEFT));
  const z =
    Number(isAnyPressed(pressedKeys, MoveKey.BACKWARD)) -
    Number(isAnyPressed(pressedKeys, MoveKey.FORWARD));
  const length = Math.hypot(x, z);

  return length === 0 ? { x: 0, z: 0 } : { x: x / length, z: z / length };
}
