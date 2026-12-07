import { describe, expect, it } from 'vitest';
import { isSameMove } from './is-same-move';

const MOVE = { x: 1, y: 0.57, z: -2, yaw: 0.5, isMoving: false, isJumping: false };

describe('isSameMove', () => {
  it('sends the first move', () => {
    expect(isSameMove(null, MOVE)).toBe(false);
  });

  it('ignores resting jitter', () => {
    expect(isSameMove(MOVE, { ...MOVE, y: MOVE.y + 1e-5 })).toBe(true);
  });

  it('detects movement, turning and state changes', () => {
    expect(isSameMove(MOVE, { ...MOVE, x: 1.1 })).toBe(false);
    expect(isSameMove(MOVE, { ...MOVE, yaw: 0.6 })).toBe(false);
    expect(isSameMove(MOVE, { ...MOVE, isJumping: true })).toBe(false);
  });
});
