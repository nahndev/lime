export const FLOOR_MODEL_URL = '/models/floor.glb';

export const GRAVITY = -9.81;
export const MAX_FRAME_DELTA = 1 / 30;

export const CHARACTER_SPEED = 3;
export const CHARACTER_TURN_SPEED = 12;
export const CHARACTER_RADIUS = 0.25;
export const CHARACTER_HALF_HEIGHT = 0.32;
export const CHARACTER_SPAWN = { x: 0, y: 1, z: 0 } as const;

export const CONTROLLER_OFFSET = 0.01;
export const CONTROLLER_SNAP_DISTANCE = 0.2;
export const CONTROLLER_STEP_HEIGHT = 0.15;

export const CAMERA_OFFSET = { x: 0, y: 6, z: 7 } as const;
export const CAMERA_FOLLOW_SPEED = 5;

export const MIN_COLLIDER_HALF_EXTENT = 0.02;
export const AXIS_ALIGNED_EPSILON = 1e-6;

export const MoveKey = {
  FORWARD: ['KeyW', 'ArrowUp'],
  BACKWARD: ['KeyS', 'ArrowDown'],
  LEFT: ['KeyA', 'ArrowLeft'],
  RIGHT: ['KeyD', 'ArrowRight'],
} as const;

export type MoveKey = keyof typeof MoveKey;
