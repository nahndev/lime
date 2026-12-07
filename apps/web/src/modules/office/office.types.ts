import type { Room } from '@colyseus/sdk';
import type { MapSchema } from '@colyseus/schema';

// `userData` of a furniture rigid body: its index in the layout (network id) and the half depth used by
// `useHeldChair` to carry it just clear of the player.
export type FurnitureUserData = { id: number; halfDepth: number };

// Kept in localStorage; the identity sent to the realtime server.
export type OfficeProfile = { userId: string; name: string };

export type FurniturePose = {
  x: number;
  y: number;
  z: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
};

// State of the realtime `office` room (`apps/realtime`).
export type OfficePlayerState = {
  userId: string;
  name: string;
  // Capsule center.
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isJumping: boolean;
};

export type OfficeFurnitureState = FurniturePose & {
  // Session id of the client simulating it; empty while at rest.
  ownerId: string;
  isHeld: boolean;
};

export type OfficeRoomState = {
  players: MapSchema<OfficePlayerState>;
  furniture: MapSchema<OfficeFurnitureState>;
};

export type OfficeRoom = Room<unknown, OfficeRoomState>;

export type MoveMessage = Omit<OfficePlayerState, 'userId' | 'name'>;

export type FurnitureUpdateMessage = FurniturePose & { id: number; isHeld: boolean };
