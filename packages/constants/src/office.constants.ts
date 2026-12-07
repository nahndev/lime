export const OFFICE_ROOM_NAME = 'office';
export const OFFICE_PLAYER_NAME_MAX_LENGTH = 24;

// Client → server messages of the office room.
export const OfficeMessage = {
  MOVE: 'move',
  CLAIM_FURNITURE: 'claim-furniture',
  SYNC_FURNITURE: 'sync-furniture',
  RELEASE_FURNITURE: 'release-furniture',
} as const;

export type OfficeMessage = (typeof OfficeMessage)[keyof typeof OfficeMessage];

// WebSocket close codes; Colyseus uses 4000-4010.
export const OfficeCloseCode = {
  REPLACED: 4100,
} as const;

export type OfficeCloseCode = (typeof OfficeCloseCode)[keyof typeof OfficeCloseCode];
