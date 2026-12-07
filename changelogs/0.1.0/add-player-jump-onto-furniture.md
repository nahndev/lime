# Add player jump onto furniture

## Currently

- The player in the office (`/office`, `apps/web/src/modules/office`) can only walk: `components/player.tsx` is a dynamic `<RigidBody>` (rotations locked, `CHARACTER_MASS` 60, capsule `friction={0}`) whose horizontal velocity is set each physics step from `W A S D` / arrows (`CHARACTER_SPEED`); the vertical velocity is left to Rapier (gravity `GRAVITY = -9.81`, contacts).
- There is no jump: no jump key (`MoveKey` in `office.constants.ts` has only movement keys; `hooks/use-pressed-keys.ts` keeps any held key but nothing reads `Space`), no jump velocity, and no ground check (nothing tells whether the player stands on the floor or on an object).
- The player cannot get on top of furniture: the capsule (~1.14 m tall, `CHARACTER_HALF_HEIGHT` 0.32, `CHARACTER_RADIUS` 0.25) only slides/pushes against chairs. Chairs (`components/office-chair.tsx`) are dynamic, light bodies (`colliders="hull"`, 3 × `CHAIR_PART_MASS` 3 kg) with the seat at ~0.29 m and the top of the backrest at ~0.71 m, so a 60 kg player landing on one may tip it over or push it away.
- The chibi model (`chibi.glb`) has a `Jump` clip (`CharacterAnimation.JUMP`), declared but unused; `ChibiCharacter` only switches between `Idle` and `Walk` from `isMovingRef`.
- Related behaviours that a jump would interact with: the hold zone (`hooks/use-hold-zone.ts`, a cylinder from the feet up, 1 m radius, 0.5 m half height) and the held chair carried over the head (`CHAIR_HOLD_HEIGHT` 1.25 m above the feet, collision group `HELD`, collides with nothing).
- References:
  - `@react-three/rapier` `RigidBody` API (`applyImpulse`, `setLinvel`), ground check with `world.castRay` / `castShape`: https://github.com/pmndrs/react-three-rapier
  - Rapier scene queries: https://rapier.rs/docs/user_guides/javascript/scene_queries
  - Previous tickets: `make-chair-holdable-and-throwable.md`, `show-player-hold-zone.md`

## Acceptance Criteria

- [x] `Space` makes the player jump, only while standing on the floor or on furniture (no double jump in the air)
- [x] The jump is high enough to land on a chair (seat ~0.29 m, backrest top ~0.71 m) and stand on it, then jump again from there
- [x] The character plays the `Jump` clip during a jump, then returns to `Idle` / `Walk` on landing
- [x] `Space` does not scroll the page and does nothing while typing in a field

## Solutions

- [x] `hooks/use-jump.ts`, called by `Player`: each physics step detects a `Space` press (edge of `pressedKeysRef`, so `usePressedKeys` keeps ignoring typing targets; `Space` added to its `preventDefault` keys), then jumps by setting the body's vertical velocity to `JUMP_SPEED` (4.5 m/s, ~1 m high) while keeping the horizontal one.
- [x] Ground check: `world.intersectionsWithShape` with a thin cylinder at the feet (`GROUND_CHECK_RADIUS` 0.2 m, narrower than the capsule so walls beside it do not count; `GROUND_CHECK_HALF_HEIGHT` 0.05 m), excluding the player, sensors and kinematic bodies (the held chair). Floor, map and dynamic chairs count as ground, so the player can stand and jump on chairs.
- [x] `JUMP_BUFFER` (0.15 s): a press just before landing still jumps. `JUMP_MIN_AIR_TIME` (0.1 s): the ground check is skipped right after take-off so the jump is not cancelled on the next step.
- [x] Animation: `useJump` returns `isJumpingRef` (true from take-off to landing). `ChibiCharacter` plays `Jump` (`LoopOnce`, clamped) from `CHARACTER_JUMP_TAKEOFF_TIME` (0.3 s, skips the crouch) while jumping, else `Walk` / `Idle`. Walking off a ledge does not play `Jump`.
- [x] Page hint: "jump with Space".
- [x] Known limits: a 60 kg player on a ~9 kg chair can tip it or push it away; standing on a chair puts it in the hold zone, so clicking can pick up the chair under the player (who then falls). The `Jump` clip lifts the hips a little on top of the physics jump.
