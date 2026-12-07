import { schema, t, type SchemaType } from '@colyseus/schema';

// Position of the capsule center; client-authoritative.
export const OfficePlayer = schema(
  {
    userId: t.string(),
    name: t.string(),
    x: t.float32().default(0),
    y: t.float32().default(0),
    z: t.float32().default(0),
    yaw: t.float32().default(0),
    isMoving: t.boolean().default(false),
    isJumping: t.boolean().default(false),
  },
  'OfficePlayer',
);

export type OfficePlayer = SchemaType<typeof OfficePlayer>;

// Simulated by its owner (a session id, empty when at rest); the others follow its pose.
export const OfficeFurniture = schema(
  {
    ownerId: t.string().default(''),
    isHeld: t.boolean().default(false),
    x: t.float32().default(0),
    y: t.float32().default(0),
    z: t.float32().default(0),
    qx: t.float32().default(0),
    qy: t.float32().default(0),
    qz: t.float32().default(0),
    qw: t.float32().default(1),
  },
  'OfficeFurniture',
);

export type OfficeFurniture = SchemaType<typeof OfficeFurniture>;

// `players` by session id; `furniture` by layout index, added the first time a piece is claimed.
export const OfficeState = schema(
  {
    players: t.map(OfficePlayer),
    furniture: t.map(OfficeFurniture),
  },
  'OfficeState',
);

export type OfficeState = SchemaType<typeof OfficeState>;
