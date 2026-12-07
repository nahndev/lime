export const OFFICE_ROOM_NAME = 'office';
export const OFFICE_PLAYER_NAME_MAX_LENGTH = 24;

// Client → server messages of the office room: the client only sends input, the server simulates.
export const OfficeMessage = {
  INPUT: 'input',
  JUMP: 'jump',
  INTERACT: 'interact',
} as const;

export type OfficeMessage = (typeof OfficeMessage)[keyof typeof OfficeMessage];

// WebSocket close codes; Colyseus uses 4000-4010.
export const OfficeCloseCode = {
  REPLACED: 4100,
} as const;

export type OfficeCloseCode = (typeof OfficeCloseCode)[keyof typeof OfficeCloseCode];

// Furniture kinds; the web app loads `/models/<value>.glb`, the server simulates their hulls.
export const OfficeFurnitureModel = {
  CHAIR: 'chair',
  TABLE: 'table',
  SMALL_TABLE: 'small-table',
  CAFE_COUNTER: 'cafe-counter',
} as const;

export type OfficeFurnitureModel = (typeof OfficeFurnitureModel)[keyof typeof OfficeFurnitureModel];

// Radius (m) of the cylinder around the player's feet: holdable furniture touching it can be picked up.
export const OFFICE_HOLD_ZONE_RADIUS = 1;
