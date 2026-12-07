export const FLOOR_MODEL_URL = "/models/floor.glb";

export const GRAVITY = -9.81;
export const MAX_FRAME_DELTA = 1 / 30;

export const CHARACTER_SPEED = 3;
export const CHARACTER_MASS = 60;
export const CHARACTER_TURN_SPEED = 12;
export const CHARACTER_RADIUS = 0.25;
export const CHARACTER_HALF_HEIGHT = 0.32;
export const CHARACTER_SPAWN = { x: 0, y: 1, z: 0 } as const;

export const CHARACTER_MODEL_URL = "/models/chibi.glb";
// The model is ~1.75 m tall; scaled to the capsule height (~1.14 m).
export const CHARACTER_MODEL_SCALE = 0.65;
export const CHARACTER_ANIMATION_FADE = 0.2;
export const CHARACTER_WALK_TIME_SCALE = 2;
// `Jump` clip time where the feet leave the ground (skips the crouch).
export const CHARACTER_JUMP_TAKEOFF_TIME = 0.3;

export const JUMP_KEY = "Space";
// Take-off speed (m/s): ~1 m high, enough to land on a chair seat or backrest.
export const JUMP_SPEED = 4.5;
// A jump pressed this long (s) before landing still fires.
export const JUMP_BUFFER = 0.15;
// Time (s) after take-off before landing is checked, so the jump is not cancelled on the first step.
export const JUMP_MIN_AIR_TIME = 0.1;
// Thin disc under the capsule; touching anything but a held chair means grounded.
export const GROUND_CHECK_RADIUS = 0.2;
export const GROUND_CHECK_HALF_HEIGHT = 0.05;

// Clip names in `chibi.glb`.
export const CharacterAnimation = {
  IDLE: "Idle",
  WALK: "Walk",
  RUN: "Run",
  WAVE: "Wave",
  JUMP: "Jump",
} as const;

export type CharacterAnimation =
  (typeof CharacterAnimation)[keyof typeof CharacterAnimation];

export const CHAIR_MODEL_URL = "/models/chair.glb";
export const CHAIR_PART_MASS = 3;
export const CHAIR_LINEAR_DAMPING = 0.5;
export const CHAIR_ANGULAR_DAMPING = 0.8;
// Origin at the floor, facing +Z; yaw in radians.
export const CHAIR_SPAWNS = [
  { position: [1.5, 0, -0.5], yaw: Math.PI },
  { position: [2.6, 0, -2.2], yaw: -Math.PI / 2 },
  { position: [-1.8, 0, -1.6], yaw: Math.PI / 4 },
  { position: [-2.4, 0, 1.2], yaw: Math.PI / 2 },
] as const;

// Velocity given to a thrown chair.
export const CHAIR_THROW_SPEED = 5;
export const CHAIR_THROW_LIFT = 3;
export const CHAIR_THROW_SPIN = 4;

// Cylinder around the player, from the feet up: furniture touching it can be held.
export const HOLD_ZONE_RADIUS = 1;
export const HOLD_ZONE_HALF_HEIGHT = 0.5;
export const HOLD_ZONE_OPACITY = 0.25;
export const HoldZoneColor = {
  IDLE: "#60a5fa",
  ACTIVE: "#f59e0b",
} as const;

// Click icon above a holdable chair's origin.
export const CHAIR_CLICK_ICON_HEIGHT = 0.95;
// Held chair's origin above the player's feet: carried over the head, clear of the capsule.
export const CHAIR_HOLD_HEIGHT = 1.25;
export const CHAIR_HOLD_FOLLOW_SPEED = 15;
export const POINTER_RAY_LENGTH = 100;
export const AIM_MIN_DISTANCE = 0.2;

export const CAMERA_OFFSET = { x: 0, y: 6, z: 7 } as const;
export const CAMERA_FOLLOW_SPEED = 5;

export const MIN_COLLIDER_HALF_EXTENT = 0.02;
export const AXIS_ALIGNED_EPSILON = 1e-6;

// Rapier collision group indices (0-15).
export const CollisionGroup = {
  PLAYER: 0,
  HELD: 1,
} as const;

export type CollisionGroup = (typeof CollisionGroup)[keyof typeof CollisionGroup];

export const MoveKey = {
  FORWARD: ["KeyW", "ArrowUp"],
  BACKWARD: ["KeyS", "ArrowDown"],
  LEFT: ["KeyA", "ArrowLeft"],
  RIGHT: ["KeyD", "ArrowRight"],
} as const;

export type MoveKey = keyof typeof MoveKey;
