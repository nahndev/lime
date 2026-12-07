import { describe, expect, it } from 'vitest';
import { isSameInput } from './is-same-input';

const INPUT = { x: 1, z: 0, yaw: 0.5 };

describe('isSameInput', () => {
  it('sends the first input', () => {
    expect(isSameInput(null, INPUT)).toBe(false);
  });

  it('ignores a tiny aim change', () => {
    expect(isSameInput(INPUT, { ...INPUT, yaw: 0.5 + 1e-5 })).toBe(true);
  });

  it('detects a direction or aim change', () => {
    expect(isSameInput(INPUT, { ...INPUT, x: 0 })).toBe(false);
    expect(isSameInput(INPUT, { ...INPUT, yaw: 0.6 })).toBe(false);
  });
});
