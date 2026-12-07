import type { Room } from '@colyseus/sdk';
import type { ArraySchema, MapSchema } from '@colyseus/schema';
import type { OfficeFurnitureModel } from '@lime/constants';

// `userData` of a furniture's root object: its id in the room, read when clicking it.
export type FurnitureUserData = { furnitureId: number };

// Kept in localStorage; the identity sent to the realtime server.
export type OfficeProfile = { userId: string; name: string };

// State of the realtime `office` room (`apps/realtime`), simulated by the server.
export type OfficePlayerState = {
  userId: string;
  name: string;
  // Feet.
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isJumping: boolean;
  // Furniture carried, -1 when none.
  heldId: number;
  // Furniture in the hold zone that a click would pick up.
  holdableIds: ArraySchema<number>;
};

export type OfficeFurnitureState = {
  model: OfficeFurnitureModel;
  x: number;
  y: number;
  z: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
};

export type OfficeRoomState = {
  players: MapSchema<OfficePlayerState>;
  furniture: MapSchema<OfficeFurnitureState>;
};

export type OfficeRoom = Room<unknown, OfficeRoomState>;

// Move direction (unit vector on XZ, or zero) and aim yaw.
export type InputMessage = { x: number; z: number; yaw: number };

export type InteractMessage = { id?: number };
