# Add tables and interior layout

## Currently

- The office (`/office`, `apps/web/src/modules/office`) shows the map (`public/models/floor.glb`: floor, walls, glass, columns) with only 4 chairs (`chair.glb`) placed at arbitrary spots (`CHAIR_SPAWNS` in `office.constants.ts`), and the player spawns at `CHARACTER_SPAWN` `(0, 1, 0)`. There is no table, counter or other interior object, and no model for them in `public/models/`.
- The furniture layout is not based on the real floor plan: chair positions were picked to stay in the open area, not to match desks or seats.
- Mockup: floor plan of the office ![Floor plan](./assets/add-table-and-interior-layout.png)
  - Grid axes `C → D → E → F` every 5000 mm (+ 3325 mm to `G`); overall 16730 mm (`C` → facade) × 6450 mm (5850 mm room + 600 mm strip along the facade, axis `1`).
  - `SẢNH` (lobby) top-left, enclosed by glass, with the entrance double doors; a partition wall with a door between `E` and `F` separates a right-hand room.
  - 4 long tables between `D` and `E` / `E` and `F` (`Bàn 3`, `Bàn 4` at the back; `Bàn 1`, `Bàn 2` at the front), each about 3600 × 1200 mm, with seats in rows `A` (back side) and `B` (front side): 3 + 3 seats each, except `Bàn 1` with 4 + 4.
  - `Bàn nhỏ 1`: small table against the right wall of the right-hand room, 1 seat (`A`).
  - `Quầy cafe 1`: cafe counter at the front-left, below the lobby.
  - `Nhan (bạn)`: the player's place, next to the cafe counter, near `D`.
  - `ĐƯỜNG PHÂN CÁCH · KHÔNG ĐẶT BÀN`: 600 mm strip along the facade (with the columns on `D`, `E`, `F`) where no table may be placed.
- How the plan matches `floor.glb` (checked from mesh bounds, `x` = along the facade, `z` = depth, front facade at `z ≈ 3.27`, back wall at `z ≈ -3.71`):
  - Columns `Cot_1`, `Cot_2`, `Cot_3` are centered at `x ≈ -2.68`, `2.30`, `7.30`, i.e. axes `D`, `E`, `F` (5 m apart); `Cot` (`x ≈ -7.73`) and the solid strip on the left are around axis `C`.
  - Lobby glass (`Kinh`, `Kinh_1` at `x ≈ -4.4`, `Kinh_2` at `z ≈ 0.25`) and the entrance (`San_truoc_cua_vao`, `x < -8.4`) match `SẢNH`; the partition `Tuong_5` / `Tuong_6` at `x ≈ 4.96` (door gap `z ≈ -3.1 … -1.8`) matches the wall between `E` and `F`.
  - Along `x` the plan fits the model (~1 m per 1000 mm); along `z` the drawing's proportions do not fit the model exactly (model room depth ~7 m vs 6450 mm), so depths read from the image are approximate.
- Chairs are dynamic bodies that the player can push, hold and throw (`components/office-chair.tsx`, hold zone, jump onto furniture). Every map mesh is a fixed collider built by `lib/get-map-colliders.ts`; there is no fixed (non-movable) furniture type yet.
- References:
  - Previous tickets: `add-chair-model-affected-by-player.md`, `make-chair-holdable-and-throwable.md`, `show-player-hold-zone.md`, `add-player-jump-onto-furniture.md`

## Acceptance Criteria

- [x] Generate some .glb models for map
- [x] When reload, with layout of image
- [x] Every furniture, add weight and set max weight, which player can hold and throw

## Solutions

- [x] Models (`apps/web/public/models/`), generated with three.js geometry + `GLTFExporter` like `chair.glb` (vertex colors, origin on the floor, faces +Z, footprint in real metres, heights × 0.7 like the chair to match the chibi):
  - `table.glb` 3.6 × 1.2 m, top at ~0.52 m, 0.14 m thick: meshes `Top`, `Leg1`…`Leg4` (one hull each, so the space under the top stays open).
  - `small-table.glb` 0.6 × 1.2 m, same build.
  - `cafe-counter.glb` 2.4 × 0.6 m, ~0.74 m high: `Cabinet`, `Top`, `CoffeeMachine`.
- [x] Layout (`office.constants.ts` + `lib/get-furniture-layout.ts`, tested): `TABLE_LAYOUT` (`Bàn 3`, `Bàn 4`, `Bàn 1`, `Bàn 2` with their seat offsets), chairs of rows A / B at `TABLE_CHAIR_DISTANCE` facing the table, `SMALL_TABLE_POSITION` with its chair facing the wall, `CAFE_COUNTER_POSITION`; 4 tables, 1 small table, 1 counter, 27 chairs. Positions are read from the plan (x via the axes D / E / F = columns `Cot_1…3`, z scaled to the model's room depth). `Bàn 4` / `Bàn 2` moved 0.2 m left of the plan: the open door leaf `Tuong_7` is ~7 cm from `Bàn 4`'s corner. The layout is constant, so every reload restores it.
- [x] Player spawn (`CHARACTER_SPAWN`) moved to `Nhan (bạn)`, next to the cafe counter.
- [x] Furniture (`components/office-furniture.tsx`, was `office-chair.tsx`): one component for every model of `FurnitureModel` (`url` + `mass` in kg: chair 15, table 90, small table 22, cafe counter 250); each hull gets `mass / meshCount`, so the body weighs `mass`. The click icon sits `FURNITURE_ICON_GAP` above the model's top. `components/office-interior.tsx` (was `office-chairs.tsx`) renders the layout; `CHAIR_SPAWNS` / `CHAIR_MODEL_URL` / `CHAIR_PART_MASS` removed.
- [x] Max weight: `use-hold-zone.ts` only marks dynamic bodies with `mass() <= MAX_HOLD_MASS` (= `CHARACTER_MASS`, 60 kg: the player cannot lift more than its own weight) as holdable, so chairs and the small table can be held and thrown (icon, zone color, click); tables and the counter cannot, they can only be pushed.
- [x] Fix: the player jumped through tables (0.05 m top, the falling capsule moves ~0.1 m per physics step). Table tops are now 0.14 m thick (top surface unchanged, shorter legs) and the player body has CCD.
- [x] Weight is felt when throwing: `getThrowVelocity(direction, mass)` keeps the full velocity up to `THROW_FULL_SPEED_MASS` (15 kg, a chair) and scales speed, lift and spin by `THROW_FULL_SPEED_MASS / mass` above it (same throw impulse), so the 22 kg small table flies ~2/3 as fast. `CHAIR_THROW_*` renamed `THROW_*`.
- [x] Weight is felt when pushing: `Player` no longer sets its horizontal velocity; each step it applies the impulse from `lib/get-move-impulse.ts`: force = mass × `CHARACTER_MOVE_RESPONSE` (8 /s) × (target − current velocity), capped at `CHARACTER_MAX_MOVE_FORCE` (1000 N). Furniture friction then resists: chairs barely slow the player, a 90 kg table is pushed at roughly 2 m/s instead of 3, and the 250 kg counter (friction ~1200 N) does not move. Same top speed and ~0.2 s to reach it or stop when walking freely.
- [x] Fix: tables could still be held. `@react-three/rapier` drops `<RigidBody mass>` for auto colliders (`colliders="hull"`), so every furniture had the default density mass (a table ~1 kg) and was under `MAX_HOLD_MASS`; the weight-based throw / push did not apply either. `OfficeFurniture` now builds the colliders itself: `colliders={false}` + one `<ConvexHullCollider mass={mass / hulls}>` per mesh, points from `lib/get-hull-points.ts` (tested).
- [x] Known limits: depths (z) from the drawing are approximate; push speeds above are estimates from friction 0.5 and depend on Rapier's contact solving.
