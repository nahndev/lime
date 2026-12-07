export const FLOOR_MODEL_URL = "/models/floor.glb";

export const GRAVITY = -9.81;
export const MAX_FRAME_DELTA = 1 / 30;

export const CHARACTER_SPEED = 3;
// Movement is a capped force, not a fixed velocity, so heavy furniture slows or stops the player.
// Force = mass × CHARACTER_MOVE_RESPONSE × (target speed − speed), at most CHARACTER_MAX_MOVE_FORCE (N).
// With floor friction ~0.5, ~1000 N cannot slide the 250 kg cafe counter.
export const CHARACTER_MOVE_RESPONSE = 8;
export const CHARACTER_MAX_MOVE_FORCE = 1000;
export const CHARACTER_MASS = 60;
export const CHARACTER_TURN_SPEED = 12;
export const CHARACTER_RADIUS = 0.25;
export const CHARACTER_HALF_HEIGHT = 0.32;
// Capsule center above the feet.
export const CHARACTER_CENTER_HEIGHT = CHARACTER_HALF_HEIGHT + CHARACTER_RADIUS;
// `Nhan (bạn)` on the floor plan, next to the cafe counter.
export const CHARACTER_SPAWN = { x: -4.4, y: 1, z: 1.85 } as const;
// Players spawn at a random point this far (m) around CHARACTER_SPAWN, so they do not overlap.
export const CHARACTER_SPAWN_SPREAD = 1;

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

// Models have their origin on the floor and face +Z; mass in kg.
export const FurnitureModel = {
  CHAIR: { url: "/models/chair.glb", mass: 15 },
  TABLE: { url: "/models/table.glb", mass: 90 },
  SMALL_TABLE: { url: "/models/small-table.glb", mass: 22 },
  CAFE_COUNTER: { url: "/models/cafe-counter.glb", mass: 250 },
} as const;

export type FurnitureModel =
  (typeof FurnitureModel)[keyof typeof FurnitureModel];

// The player cannot lift more than its own weight; heavier furniture can only be pushed.
export const MAX_HOLD_MASS = CHARACTER_MASS;
export const FURNITURE_LINEAR_DAMPING = 0.5;
export const FURNITURE_ANGULAR_DAMPING = 0.8;

// Floor plan `changelogs/0.1.0/assets/add-table-and-interior-layout.png`, in metres:
// x along the facade (axes D, E, F at -2.68, 2.3, 7.3), z towards the facade.
// `Bàn 4` / `Bàn 2` sit 0.2 m left of the plan to clear the open door leaf (`Tuong_7`).
export const TABLE_LAYOUT = [
  { name: "Bàn 3", position: [-1.38, -2.22], chairOffsets: [-1.2, 0, 1.2] },
  { name: "Bàn 4", position: [2.6, -2.22], chairOffsets: [-1.2, 0, 1.2] },
  {
    name: "Bàn 1",
    position: [-1.38, 0.7],
    chairOffsets: [-1.35, -0.45, 0.45, 1.35],
  },
  { name: "Bàn 2", position: [2.6, 0.7], chairOffsets: [-1.2, 0, 1.2] },
] as const;
// Chairs of rows A (back) and B (front), from the table's center.
export const TABLE_CHAIR_DISTANCE = 0.95;
export const SMALL_TABLE_POSITION = [7.69, -0.47] as const;
export const SMALL_TABLE_CHAIR_DISTANCE = 0.6;
export const CAFE_COUNTER_POSITION = [-5.73, 1.29] as const;

// Velocity given to a thrown chair.
export const THROW_SPEED = 5;
export const THROW_LIFT = 3;
export const THROW_SPIN = 4;
// Up to this mass (kg) a throw gets the full velocity; heavier ones get THROW_FULL_SPEED_MASS / mass of it
// (same throw impulse).
export const THROW_FULL_SPEED_MASS = 15;

// Cylinder around the player, from the feet up: furniture touching it can be held.
export const HOLD_ZONE_RADIUS = 1;
export const HOLD_ZONE_HALF_HEIGHT = 0.5;
export const HOLD_ZONE_OPACITY = 0.25;
export const HoldZoneColor = {
  IDLE: "#60a5fa",
  ACTIVE: "#f59e0b",
} as const;

// Gap between a holdable furniture's top and its click icon.
export const FURNITURE_ICON_GAP = 0.25;
// Carried in front: the object's back sits HOLD_GAP beyond the capsule, its bottom HOLD_LIFT above the feet.
export const HOLD_GAP = 0.15;
export const HOLD_LIFT = 0.2;
export const HOLD_FOLLOW_SPEED = 15;
// A throw first swings the object over the head (bottom THROW_WINDUP_HEIGHT above the feet, clear of the
// capsule), then releases it after THROW_WINDUP_TIME seconds.
export const THROW_WINDUP_HEIGHT = 1.25;
export const THROW_WINDUP_TIME = 0.2;
export const POINTER_RAY_LENGTH = 100;
export const AIM_MIN_DISTANCE = 0.2;

// Name above the character, from the feet.
export const NAME_TAG_HEIGHT = 1.35;

export const CAMERA_OFFSET = { x: 0, y: 6, z: 7 } as const;
export const CAMERA_FOLLOW_SPEED = 5;

export const MIN_COLLIDER_HALF_EXTENT = 0.02;
export const AXIS_ALIGNED_EPSILON = 1e-6;

// Rapier collision group indices (0-15).
export const CollisionGroup = {
  PLAYER: 0,
  HELD: 1,
  MAP: 2,
  FURNITURE: 3,
  REMOTE_PLAYER: 4,
} as const;

export type CollisionGroup =
  (typeof CollisionGroup)[keyof typeof CollisionGroup];

export const MoveKey = {
  FORWARD: ["KeyW", "ArrowUp"],
  BACKWARD: ["KeyS", "ArrowDown"],
  LEFT: ["KeyA", "ArrowLeft"],
  RIGHT: ["KeyD", "ArrowRight"],
} as const;

export type MoveKey = keyof typeof MoveKey;

export const PROFILE_STORAGE_KEY = 'lime.office.profile';

export const OfficeConnectionStatus = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  FAILED: 'failed',
  REPLACED: 'replaced',
} as const;

export type OfficeConnectionStatus =
  (typeof OfficeConnectionStatus)[keyof typeof OfficeConnectionStatus];

// Seconds between two state messages (own player, owned furniture).
export const SYNC_INTERVAL = 0.05;
// Remote players and furniture ease toward their synced pose; farther than this (m), they jump to it.
export const REMOTE_FOLLOW_SPEED = 12;
export const REMOTE_TELEPORT_DISTANCE = 2;
// Free furniture moving faster than this (m/s) in the local simulation is claimed, to become its source.
export const FURNITURE_CLAIM_MIN_SPEED = 0.3;
// Owned furniture slower than FURNITURE_REST_SPEED (m/s, rad/s) for FURNITURE_REST_TIME (s) is released.
export const FURNITURE_REST_SPEED = 0.05;
export const FURNITURE_REST_TIME = 0.5;
// A claim / release not reflected in the state yet is sent again after this (s).
export const FURNITURE_REQUEST_RETRY = 0.5;
