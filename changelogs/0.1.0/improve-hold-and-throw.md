# Improve hold and throw

## Currently

- Hold / throw lives in `hooks/use-held-chair.ts` (`apps/web/src/modules/office`), used by `Player`; the hook and its constants (`CHAIR_HOLD_HEIGHT`, `CHAIR_HOLD_FOLLOW_SPEED`) are still named after chairs, but it handles any furniture.
- What can be held: dynamic bodies touching the hold zone (`hooks/use-hold-zone.ts`, cylinder of `HOLD_ZONE_RADIUS` 1 m around the feet) with `mass() <= MAX_HOLD_MASS` (= `CHARACTER_MASS`, 60 kg): today the chairs (15 kg) and the small table (22 kg), not the long tables (90 kg) or the cafe counter (250 kg). The zone turns amber and a click icon shows above each holdable object.
- Hold: a left click on the canvas raycasts from the camera (`POINTER_RAY_LENGTH`); it takes the clicked object if it is holdable, otherwise the nearest holdable one (horizontal distance). The object becomes kinematic, collides with nothing (`HELD_COLLISION_GROUPS`, empty filter) and eases (`CHAIR_HOLD_FOLLOW_SPEED`) to `CHAIR_HOLD_HEIGHT` (1.25 m) above the feet, upright and turned with the aim. Every object is carried at the same height and pose whatever its size or weight (the 1.2 m small table like a chair), and it passes through walls while carried.
- Throw: the next left click, anywhere. Always in the aim direction (yaw from the player to the mouse on the floor), with a fixed velocity from `lib/get-throw-velocity.ts` (`THROW_SPEED` 5 m/s, `THROW_LIFT` 3 m/s, `THROW_SPIN` 4 rad/s) scaled down by `THROW_FULL_SPEED_MASS / mass` above 15 kg. There is no charge / power, no aiming of distance or height (the mouse distance is ignored), no trajectory preview and no way to put the object down gently: a click always throws.
- After a throw, the object collides only with the map (`THROWN_COLLISION_GROUPS`) until it no longer overlaps any furniture or the player, then gets `FURNITURE_COLLISION_GROUPS` back (checked every physics step with `world.intersectionsWithShape`). This fixes furniture being shoved when picking up / throwing, but is not committed yet.
- Feedback: no animation for picking up, carrying or throwing (`chibi.glb` has `Idle`, `Walk`, `Run`, `Wave`, `Jump` only; the arms do not hold the object); the page hint only says "Click a nearby chair to hold it, click again to throw it" (now holds any light furniture).
- Interactions with other features: carrying does not slow the player or lower the jump; standing on a chair puts it in the hold zone, so it can be picked up from under the player's feet.
- References:
  - Previous tickets: `make-chair-holdable-and-throwable.md`, `show-player-hold-zone.md`, `add-table-and-interior-layout.md`
  - Rapier collision groups / scene queries: https://rapier.rs/docs/user_guides/javascript/colliders#collision-groups-and-solver-groups, https://rapier.rs/docs/user_guides/javascript/scene_queries

## Acceptance Criteria

- [x] When hold a furniture, it in front player
- [x] When throw a furniture, move it on under player and throw these

## Solutions

- [x] Carry in front (`lib/get-hold-target.ts`, tested): `HoldPose.FRONT` puts the held object's origin along the aim at `CHARACTER_RADIUS + HOLD_GAP + halfDepth` from the feet, its bottom `HOLD_LIFT` (0.3 m) above them, turned with the aim. `halfDepth` (half size along the model's Z) comes from the model bounds and is stored in the rigid body's `userData` by `OfficeFurniture` (`FurnitureUserData` in `office.types.ts`), so a chair and the 1.2 m small table both sit just clear of the capsule.
- [x] Throw with a wind-up (`hooks/use-held-chair.ts`): the second click starts it; for `THROW_WINDUP_TIME` (0.2 s) the object eases to `HoldPose.OVERHEAD` (bottom `THROW_WINDUP_HEIGHT`, 1.25 m above the feet, clear of the capsule), then it is released with `getThrowVelocity` along the aim. Clicks during the wind-up are ignored; the release happens in the physics step.
- [x] The thrown object keeps the overlap-safe groups (only the map until clear of furniture / player), so the release over the head does not shove anything.
- [x] `CHAIR_HOLD_HEIGHT` / `CHAIR_HOLD_FOLLOW_SPEED` replaced by `HOLD_GAP`, `HOLD_LIFT`, `HOLD_FOLLOW_SPEED`, `THROW_WINDUP_HEIGHT`, `THROW_WINDUP_TIME`; page hint: "Click light furniture in your zone to carry it, click again to throw it."
- [x] Not changed (rest of `Currently`): no charge / distance aiming, no put-down, no hold animation, the object still passes through walls and furniture while carried, the chair under the player can still be picked up.
