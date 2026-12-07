import { interactionGroups, type RapierRigidBody } from '@react-three/rapier';
import { CollisionGroup } from '../office.constants';

// Rapier collides A and B only if A's memberships match B's filters and B's memberships match A's.
export const PLAYER_COLLISION_GROUPS = interactionGroups(CollisionGroup.PLAYER);
// Other players are simulated by their own client: here they only block the local player.
export const REMOTE_PLAYER_COLLISION_GROUPS = interactionGroups(CollisionGroup.REMOTE_PLAYER, [
  CollisionGroup.PLAYER,
]);
export const MAP_COLLISION_GROUPS = interactionGroups(CollisionGroup.MAP);
export const FURNITURE_COLLISION_GROUPS = interactionGroups(CollisionGroup.FURNITURE);
// Empty filter: a carried object collides with nothing, so it never shoves what it passes through.
export const HELD_COLLISION_GROUPS = interactionGroups(CollisionGroup.HELD, []);
// Just thrown and still overlapping something: only the map stops it until it is clear.
export const THROWN_COLLISION_GROUPS = interactionGroups(CollisionGroup.FURNITURE, [
  CollisionGroup.MAP,
]);

export const setCollisionGroups = (body: RapierRigidBody, groups: number) => {
  for (let index = 0; index < body.numColliders(); index++) {
    body.collider(index).setCollisionGroups(groups);
  }
};
