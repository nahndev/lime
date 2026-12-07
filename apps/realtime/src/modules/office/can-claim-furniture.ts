import type { OfficeFurniture } from './office.state.js';

// Free or own furniture can always be claimed; a held one never; one moved by someone else only to hold it.
export function canClaimFurniture(
  furniture: Pick<OfficeFurniture, 'ownerId' | 'isHeld'> | undefined,
  sessionId: string,
  isHeld: boolean,
) {
  if (!furniture?.ownerId || furniture.ownerId === sessionId) return true;
  if (furniture.isHeld) return false;
  return isHeld;
}
