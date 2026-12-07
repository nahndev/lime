import { CollisionGroup } from './office.constants.js';

const ALL_GROUPS = Object.values(CollisionGroup);

// Rapier packs memberships in the high 16 bits and filters in the low 16; A and B collide only if A's
// memberships match B's filters and B's memberships match A's.
const interactionGroups = (membership: CollisionGroup, filters: readonly CollisionGroup[] = ALL_GROUPS) =>
  ((1 << membership) << 16) | filters.reduce<number>((bits, group) => bits | (1 << group), 0);

export const PLAYER_COLLISION_GROUPS = interactionGroups(CollisionGroup.PLAYER);
export const MAP_COLLISION_GROUPS = interactionGroups(CollisionGroup.MAP);
export const FURNITURE_COLLISION_GROUPS = interactionGroups(CollisionGroup.FURNITURE);
// Empty filter: a carried object collides with nothing, so it never shoves what it passes through.
export const HELD_COLLISION_GROUPS = interactionGroups(CollisionGroup.HELD, []);
// Just thrown and still overlapping something: only the map stops it until it is clear.
export const THROWN_COLLISION_GROUPS = interactionGroups(CollisionGroup.FURNITURE, [CollisionGroup.MAP]);
// Ground check: the map and furniture at rest or flying, not held furniture or players.
export const GROUND_QUERY_GROUPS = interactionGroups(CollisionGroup.PLAYER, [
  CollisionGroup.MAP,
  CollisionGroup.FURNITURE,
]);
