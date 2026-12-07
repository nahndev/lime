import { describe, expect, it } from 'vitest';
import { getMoveDirection } from './get-move-direction';

describe('getMoveDirection', () => {
  it('returns zero when no movement key is pressed', () => {
    expect(getMoveDirection(new Set(['Space']))).toEqual({ x: 0, z: 0 });
  });

  it('maps WASD and arrow keys to the XZ plane', () => {
    expect(getMoveDirection(new Set(['KeyW']))).toEqual({ x: 0, z: -1 });
    expect(getMoveDirection(new Set(['ArrowDown']))).toEqual({ x: 0, z: 1 });
    expect(getMoveDirection(new Set(['KeyA']))).toEqual({ x: -1, z: 0 });
    expect(getMoveDirection(new Set(['ArrowRight']))).toEqual({ x: 1, z: 0 });
  });

  it('normalizes diagonal movement', () => {
    const { x, z } = getMoveDirection(new Set(['KeyW', 'KeyD']));
    expect(x).toBeCloseTo(Math.SQRT1_2);
    expect(z).toBeCloseTo(-Math.SQRT1_2);
  });

  it('cancels opposite keys', () => {
    expect(getMoveDirection(new Set(['KeyW', 'ArrowDown']))).toEqual({ x: 0, z: 0 });
  });
});
