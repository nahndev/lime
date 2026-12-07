# Show player hold zone and highlight it when touching furniture

## Currently

- In the office (`/office`, `apps/web/src/modules/office`), a left click on a chair holds it only if the chair is within `CHAIR_HOLD_REACH` (1.6 m) of the player (`hooks/use-held-chair.ts`). The check is a horizontal distance between the player's and the chair's origins, done only at click time; a second click throws the held chair toward the mouse aim.
- The hold zone is invisible: nothing in the scene shows the reach around the player. A click outside it does nothing and gives no feedback, so the player has to guess whether a chair can be picked up.
- Nothing tracks which furniture is inside the reach between clicks: there is no sensor collider around the player and no per-frame overlap check. Chairs are dynamic `<RigidBody colliders="hull">` (`components/office-chair.tsx`, `CHAIR_SPAWNS`); the player is a kinematic body with a `CapsuleCollider` moved by Rapier's `KinematicCharacterController` (`components/player.tsx`).
- Chairs are the only furniture; the map (`floor.glb`: floor, walls, glass, columns) is a fixed body and is not furniture.
- `office-scene.tsx` locally renders `<Physics debug>` (collider wireframes), which is not committed and is not a hold-zone indicator.
- References:
  - `@react-three/rapier` sensors and intersection events (`sensor`, `onIntersectionEnter` / `onIntersectionExit`): https://github.com/pmndrs/react-three-rapier#sensors
  - Rapier collision events / sensors: https://rapier.rs/docs/user_guides/javascript/colliders#sensor
  - Previous ticket: `make-chair-holdable-and-throwable.md`

## Acceptance Criteria

- [x] Show zone, which when it colision with other furniture then when click, the player can hold this furniture
- [x] When zone collision with other furniture, change color
- [x] On furniture, show `click` icon on top model

## Solutions

- [x] Zone detection (`hooks/use-hold-zone.ts`): after every physics step, a Rapier shape query (`world.intersectionsWithShape`, excluding the player) with a cylinder (`HOLD_ZONE_RADIUS` 1 m, `HOLD_ZONE_HALF_HEIGHT` 0.5 m, standing on the player's feet) fills `holdableRef` with the handles of the dynamic bodies it touches. A query instead of a sensor collider: no extra collider on the player body, and a held chair (kinematic) drops out by itself.
- [x] Shared state: `OfficeScene` owns `holdableRef` (`Set<number>` of body handles) and passes it as a prop to `Player` and `OfficeChairs`; read in `useFrame` / click handlers, so no React re-render. (`@lime/store-context` from `RULE.md` does not exist in the repo.)
- [x] Zone visual (`components/hold-zone.tsx`): transparent floor disc + solid ring at the player's feet (inside the player body, does not turn with the aim), `HoldZoneColor.IDLE` (blue) / `HoldZoneColor.ACTIVE` (amber) while `holdableRef` is not empty.
- [x] Hold (`hooks/use-held-chair.ts`): `CHAIR_HOLD_REACH` replaced by the zone. A click holds the clicked chair if it is in the zone, otherwise the nearest chair in the zone; nothing when the zone is empty. Throw on the next click is unchanged.
- [x] Click icon (`components/office-chair.tsx`): drei `<Html>` with lucide `MousePointerClickIcon`, shown only while the chair is in the zone, anchored `CHAIR_CLICK_ICON_HEIGHT` above the chair's origin in world space (does not tumble with the chair), `pointer-events-none` so clicks reach the canvas.
