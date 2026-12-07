import { schema, t, type SchemaType } from '@colyseus/schema';

// Simulated by the server from the player's input; position of the feet.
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
    // Furniture carried, -1 when none.
    heldId: t.int16().default(-1),
    // Furniture in the hold zone that a click would pick up.
    holdableIds: t.array('uint8'),
  },
  'OfficePlayer',
);

export type OfficePlayer = SchemaType<typeof OfficePlayer>;

// Origin on the floor, center of the footprint.
export const OfficeFurniture = schema(
  {
    model: t.string(),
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

// `players` by session id; `furniture` by layout index.
export const OfficeState = schema(
  {
    players: t.map(OfficePlayer),
    furniture: t.map(OfficeFurniture),
  },
  'OfficeState',
);

export type OfficeState = SchemaType<typeof OfficeState>;
