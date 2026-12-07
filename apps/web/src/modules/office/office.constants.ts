import { OfficeFurnitureModel } from '@lime/constants';

export const FLOOR_MODEL_URL = '/models/floor.glb';

export const MAX_FRAME_DELTA = 1 / 30;

export const CHARACTER_TURN_SPEED = 12;
export const CHARACTER_MODEL_URL = '/models/chibi.glb';
// The model is ~1.75 m tall; scaled to the server's capsule height (~1.14 m).
export const CHARACTER_MODEL_SCALE = 0.65;
export const CHARACTER_ANIMATION_FADE = 0.2;
export const CHARACTER_WALK_TIME_SCALE = 2;
// `Jump` clip time where the feet leave the ground (skips the crouch).
export const CHARACTER_JUMP_TAKEOFF_TIME = 0.3;

// Clip names in `chibi.glb`.
export const CharacterAnimation = {
  IDLE: 'Idle',
  WALK: 'Walk',
  RUN: 'Run',
  WAVE: 'Wave',
  JUMP: 'Jump',
} as const;

export type CharacterAnimation = (typeof CharacterAnimation)[keyof typeof CharacterAnimation];

// Models have their origin on the floor and face +Z.
export const FurnitureModelUrl = {
  [OfficeFurnitureModel.CHAIR]: '/models/chair.glb',
  [OfficeFurnitureModel.TABLE]: '/models/table.glb',
  [OfficeFurnitureModel.SMALL_TABLE]: '/models/small-table.glb',
  [OfficeFurnitureModel.CAFE_COUNTER]: '/models/cafe-counter.glb',
} as const satisfies Record<OfficeFurnitureModel, string>;

export const HOLD_ZONE_OPACITY = 0.25;
export const HoldZoneColor = {
  IDLE: '#60a5fa',
  ACTIVE: '#f59e0b',
} as const;

// Gap between a holdable furniture's top and its click icon.
export const FURNITURE_ICON_GAP = 0.25;
// Below this distance (m) from the character, the mouse does not change the aim.
export const AIM_MIN_DISTANCE = 0.2;
// Name above the character, from the feet.
export const NAME_TAG_HEIGHT = 1.35;

export const CAMERA_OFFSET = { x: 0, y: 6, z: 7 } as const;
// The camera looks at this height (m) above the local character's feet.
export const CAMERA_TARGET_HEIGHT = 0.57;
export const CAMERA_FOLLOW_SPEED = 5;

// Used by `get-map-colliders`, for the server's colliders (`scripts/export-office-physics.mts`).
export const MIN_COLLIDER_HALF_EXTENT = 0.02;
export const AXIS_ALIGNED_EPSILON = 1e-6;

export const JUMP_KEY = 'Space';

export const MoveKey = {
  FORWARD: ['KeyW', 'ArrowUp'],
  BACKWARD: ['KeyS', 'ArrowDown'],
  LEFT: ['KeyA', 'ArrowLeft'],
  RIGHT: ['KeyD', 'ArrowRight'],
} as const;

export type MoveKey = keyof typeof MoveKey;

export const PROFILE_STORAGE_KEY = 'lime.office.profile';

export const OfficeConnectionStatus = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  FAILED: 'failed',
  REPLACED: 'replaced',
} as const;

export type OfficeConnectionStatus = (typeof OfficeConnectionStatus)[keyof typeof OfficeConnectionStatus];

// Minimum seconds between two aim updates sent to the server.
export const AIM_SEND_INTERVAL = 0.05;
// Characters and furniture ease toward the server's pose; farther than this (m), they jump to it.
export const FOLLOW_SPEED = 15;
export const TELEPORT_DISTANCE = 2;
