# Make chair holdable and throwable

## Currently

- The office (`/office`, `apps/web/src/modules/office`) has 4 chairs (`public/models/chair.glb`, `CHAIR_SPAWNS`), each a dynamic `<RigidBody colliders="hull">` in `components/office-chair.tsx` (one convex hull per mesh: `Seat`, `Backrest`, `Base`; `CHAIR_PART_MASS` each, CCD on).
- The only interaction is automatic: when the moving player bumps into a chair, `Player` (`components/player.tsx`) reads the character controller's computed collisions and sets the chair's velocity from `lib/get-throw-velocity.ts` (`CHAIR_THROW_SPEED` along the move direction, `CHAIR_THROW_LIFT`, `CHAIR_THROW_SPIN`), at most once per `CHAIR_THROW_COOLDOWN` per body. The player cannot choose to pick a chair up, carry it, or throw it; touching a chair always throws it.
- Input is keyboard only and covers movement only: `hooks/use-pressed-keys.ts` keeps the held keys and `MoveKey` (`office.constants.ts`) maps `W A S D` / arrows. There is no action key (e.g. pick up / throw) and no mouse input on the canvas. The page header says only "Move with W A S D or the arrow keys."
- The player is a kinematic body moved by Rapier's `KinematicCharacterController`; it does not track which object is nearby or held. The chibi model (`chibi.glb`) has clips `Idle`, `Walk`, `Run`, `Wave`, `Jump` but no hold / carry / throw clip; only `Idle` and `Walk` are used.
- `office-scene.tsx` currently renders `<Physics debug>` (collider wireframes visible).
- References:
  - Rapier character controller, interaction with dynamic bodies: https://rapier.rs/docs/user_guides/javascript/character_controller
  - `@react-three/rapier` `RigidBody` (type switching, `setBodyType`, `setNextKinematicTranslation`): https://github.com/pmndrs/react-three-rapier
  - Previous tickets: `add-chair-model-affected-by-player.md`, `add-3d-office-room-with-throwable-furniture.md`

## Acceptance Criteria

- [x] Make character sight follow mouse position
- [x] Click to hold a furniture
- [x] Re-Click to throw a furniture

## Solutions

- [x] Aim: each frame `Player` casts the camera ray through the mouse (`state.pointer`) onto the ground plane at the player's feet; `aimYawRef` = yaw from the player to that point (kept when closer than `AIM_MIN_DISTANCE`, so it does not spin under the cursor). The character always turns toward the aim (`CHARACTER_TURN_SPEED`), also while walking sideways/backwards.
- [x] Hold (`hooks/use-held-chair.ts`): left `pointerdown` on the canvas casts a Rapier ray (`world.castRay`, excluding the player) from the camera through the click; a dynamic body hit within `CHAIR_HOLD_REACH` (1.6 m, horizontal) becomes `KinematicPositionBased` and is carried over the head (`CHAIR_HOLD_HEIGHT` above the feet), upright and turned with the aim, eased in with `CHAIR_HOLD_FOLLOW_SPEED` each physics step.
- [x] Throw: the next left click switches the held chair back to `Dynamic` and sets its velocity with `getThrowVelocity` along the aim direction (same speed, lift and tumble as the bump throw).
- [x] The player is a dynamic body (rotations locked, `CHARACTER_MASS`, no friction) driven by setting its horizontal velocity each physics step; Rapier handles gravity and pushes chairs on contact. This replaces the `KinematicCharacterController` and the bump-to-throw from `add-chair-model-affected-by-player.md` (`CHAIR_THROW_COOLDOWN`, `CONTROLLER_*` removed).
- [x] Collision groups (`CollisionGroup`): the player's capsule is only in `PLAYER`; a held chair's colliders switch to `HELD` (collides with nothing) and get their groups back when thrown, so the carried chair never pushes the player.
- [x] Page hint updated (mouse aim, click to hold / throw).
- [x] Known limit: a held chair is kinematic, so it can pass into walls while carried; it collides again once thrown.
- [x] Fix: picking up / throwing an object shoved the furniture it touched very fast.
  - Cause 1: `HELD = interactionGroups(HELD, HELD)` did not "collide with nothing": the other colliders had the default groups (every membership / filter bit, `HELD` included), so the carried kinematic body (infinite mass) still hit every furniture and wall while rising to the head.
  - Cause 2: on throw the original groups came back at once, so if the object was inside another one, Rapier pushed both apart at high speed.
  - Groups are now explicit (`lib/collision-groups.ts`): map `MAP`, furniture `FURNITURE`, player `PLAYER`; a held object has an empty filter (collides with nothing); a thrown one uses `THROWN_COLLISION_GROUPS` (collides only with the map) until no furniture / player overlaps it, checked every physics step with `world.intersectionsWithShape`, then gets `FURNITURE` back.
