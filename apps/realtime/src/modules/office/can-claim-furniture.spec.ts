import { describe, expect, it } from 'vitest';
import { canClaimFurniture } from './can-claim-furniture.js';

describe('canClaimFurniture', () => {
  it('allows free furniture', () => {
    expect(canClaimFurniture(undefined, 'a', false)).toBe(true);
    expect(canClaimFurniture({ ownerId: '', isHeld: false }, 'a', true)).toBe(true);
  });

  it('allows the owner to claim again', () => {
    expect(canClaimFurniture({ ownerId: 'a', isHeld: true }, 'a', false)).toBe(true);
  });

  it('refuses furniture held by someone else', () => {
    expect(canClaimFurniture({ ownerId: 'b', isHeld: true }, 'a', true)).toBe(false);
  });

  it('lets a hold take over furniture moved by someone else', () => {
    expect(canClaimFurniture({ ownerId: 'b', isHeld: false }, 'a', true)).toBe(true);
    expect(canClaimFurniture({ ownerId: 'b', isHeld: false }, 'a', false)).toBe(false);
  });
});
