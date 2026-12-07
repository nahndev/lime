import { OfficeFurnitureModel } from '@lime/constants';

export const OFFICE_MAX_CLIENTS = 50;
export const RECONNECTION_SECONDS = 15;
// State patches per second sent to the clients.
export const PATCH_INTERVAL_MS = 1000 / 30;

export const PHYSICS_TIMESTEP = 1 / 60;
// Steps run at most per tick to catch up after a slow tick.
export const MAX_STEPS_PER_TICK = 4;
export const GRAVITY = -9.81;
// Smaller pose changes (m, quaternion units) are not written to the state.
export const POSE_EPSILON = 1e-4;

export const CHARACTER_RADIUS = 0.25;
export const CHARACTER_HALF_HEIGHT = 0.32;
// Capsule center above the feet.
export const CHARACTER_CENTER_HEIGHT = CHARACTER_HALF_HEIGHT + CHARACTER_RADIUS;
export const CHARACTER_MASS = 60;
export const CHARACTER_SPEED = 3;
// Movement is a capped force, not a fixed velocity, so heavy furniture slows or stops the player.
// Force = mass × CHARACTER_MOVE_RESPONSE × (target speed − speed), at most CHARACTER_MAX_MOVE_FORCE (N).
// With floor friction ~0.5, ~1000 N cannot slide the 250 kg cafe counter.
export const CHARACTER_MOVE_RESPONSE = 8;
export const CHARACTER_MAX_MOVE_FORCE = 1000;
// `Nhan (bạn)` on the floor plan, next to the cafe counter (feet).
export const CHARACTER_SPAWN = { x: -4.4, y: 0.1, z: 1.85 } as const;
// Players spawn at a random point this far (m) around CHARACTER_SPAWN, so they do not overlap.
export const CHARACTER_SPAWN_SPREAD = 1;
export const CHARACTER_SPAWN_YAW = Math.PI;

// Take-off speed (m/s): ~1 m high, enough to land on a chair seat or backrest.
export const JUMP_SPEED = 4.5;
// A jump pressed this long (s) before landing still fires.
export const JUMP_BUFFER = 0.15;
// Time (s) after take-off before landing is checked, so the jump is not cancelled on the first step.
export const JUMP_MIN_AIR_TIME = 0.1;
// Thin disc under the capsule; touching the map or furniture means grounded.
export const GROUND_CHECK_RADIUS = 0.2;
export const GROUND_CHECK_HALF_HEIGHT = 0.05;

// Models have their origin on the floor and face +Z; mass in kg.
export const FurnitureMass = {
  [OfficeFurnitureModel.CHAIR]: 15,
  [OfficeFurnitureModel.TABLE]: 90,
  [OfficeFurnitureModel.SMALL_TABLE]: 22,
  [OfficeFurnitureModel.CAFE_COUNTER]: 250,
} as const satisfies Record<OfficeFurnitureModel, number>;
export const FURNITURE_LINEAR_DAMPING = 0.5;
export const FURNITURE_ANGULAR_DAMPING = 0.8;
// The player cannot lift more than its own weight; heavier furniture can only be pushed.
export const MAX_HOLD_MASS = CHARACTER_MASS;

// Floor plan `changelogs/0.1.0/assets/add-table-and-interior-layout.png`, in metres:
// x along the facade (axes D, E, F at -2.68, 2.3, 7.3), z towards the facade.
// `Bàn 4` / `Bàn 2` sit 0.2 m left of the plan to clear the open door leaf (`Tuong_7`).
export const TABLE_LAYOUT = [
  { name: 'Bàn 3', position: [-1.38, -2.22], chairOffsets: [-1.2, 0, 1.2] },
  { name: 'Bàn 4', position: [2.6, -2.22], chairOffsets: [-1.2, 0, 1.2] },
  { name: 'Bàn 1', position: [-1.38, 0.7], chairOffsets: [-1.35, -0.45, 0.45, 1.35] },
  { name: 'Bàn 2', position: [2.6, 0.7], chairOffsets: [-1.2, 0, 1.2] },
] as const;
// Chairs of rows A (back) and B (front), from the table's center.
export const TABLE_CHAIR_DISTANCE = 0.95;
export const SMALL_TABLE_POSITION = [7.69, -0.47] as const;
export const SMALL_TABLE_CHAIR_DISTANCE = 0.6;
export const CAFE_COUNTER_POSITION = [-5.73, 1.29] as const;

// Height of the hold zone cylinder (from the feet up), whose radius is OFFICE_HOLD_ZONE_RADIUS.
export const HOLD_ZONE_HALF_HEIGHT = 0.5;
// Carried in front: the object's back sits HOLD_GAP beyond the capsule, its bottom HOLD_LIFT above the feet.
export const HOLD_GAP = 0.15;
export const HOLD_LIFT = 0.2;
export const HOLD_FOLLOW_SPEED = 15;
// A throw first swings the object over the head (bottom THROW_WINDUP_HEIGHT above the feet, clear of the
// capsule), then releases it after THROW_WINDUP_TIME seconds.
export const THROW_WINDUP_HEIGHT = 1.25;
export const THROW_WINDUP_TIME = 0.2;
// Velocity given to a thrown object.
export const THROW_SPEED = 5;
export const THROW_LIFT = 3;
export const THROW_SPIN = 4;
// Up to this mass (kg) a throw gets the full velocity; heavier ones get THROW_FULL_SPEED_MASS / mass of it
// (same throw impulse).
export const THROW_FULL_SPEED_MASS = 15;

// Rapier collision group indices (0-15).
export const CollisionGroup = {
  PLAYER: 0,
  HELD: 1,
  MAP: 2,
  FURNITURE: 3,
} as const;

export type CollisionGroup = (typeof CollisionGroup)[keyof typeof CollisionGroup];

// Upper bound of furniture ids (indexes in `getFurnitureLayout`).
export const OFFICE_MAX_FURNITURE_ID = 255;
