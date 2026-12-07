# Add chair model that the player can affect

## Currently

- The office (`/office`, `apps/web/src/modules/office`) has only the map (`public/models/floor.glb`: floor, walls, glass, columns) and the player character (`public/models/chibi.glb`); there is no furniture in the room.
- `chair.glb` is not in the repo yet (not in `apps/web/public/models/`); its size, origin, facing direction and mesh layout are unknown.
- Every map collider is fixed: `OfficeMap` builds one `<CuboidCollider>` per mesh (`lib/get-map-colliders.ts`) inside a `RigidBody type="fixed"`. There is no dynamic (movable) rigid body in the scene.
- The player is a kinematic body moved by Rapier's `KinematicCharacterController` (`components/player.tsx`): it treats every collider as an obstacle and does not push anything; autostep is set with `includeDynamicBodies = false`.
- The ticket `add-3d-office-room-with-throwable-furniture.md` left picking up / throwing furniture out of scope; there is no interaction with objects (no push, pick up or sit) yet.
- References:
  - Rapier character controller, interaction with dynamic bodies: https://rapier.rs/docs/user_guides/javascript/character_controller
  - `@react-three/rapier` `RigidBody` (dynamic, `colliders="hull"`, mass): https://github.com/pmndrs/react-three-rapier

## Acceptance Criteria

- [x] Make chair.glb
- [x] Make for player can effect to this chair
- [x] When collider, throw chair

## Solutions

- [x] `apps/web/public/models/chair.glb` (~110 KB): office chair generated from three.js geometry (rounded boxes, cylinders, spheres) and exported with `GLTFExporter`, vertex colors (blue fabric, dark frame, metal gas lift), no textures. 3 meshes: `Seat` (cushion, plate, armrests), `Backrest` (cushion, support), `Base` (gas lift, 5-star legs, casters). Origin at the floor center, faces +Z, ~0.71 m tall (seat at ~0.29 m), sized to the chibi (~1.14 m).
- [x] `OfficeChair`: `useGLTF` (preloaded) + `scene.clone()` per instance, casts/receives shadows, inside a dynamic `<RigidBody colliders="hull">` (one convex hull per mesh, `CHAIR_PART_MASS` each), linear/angular damping and CCD so a thrown chair does not pass through thin walls/glass. `OfficeChairs` places `CHAIR_SPAWNS` (4 chairs) in the open area of the map.
- [x] Throw: in `Player`'s physics step, after `computeColliderMovement`, every computed collision whose body is dynamic gets a new velocity from `lib/get-throw-velocity.ts`: `CHAIR_THROW_SPEED` along the move direction, `CHAIR_THROW_LIFT` up, and a forward tumble (`CHAIR_THROW_SPIN` around up × direction). Velocity is set directly, so the throw does not depend on mass. Only while moving, at most once per `CHAIR_THROW_COOLDOWN` (0.5 s) per body.
- [x] Player stays kinematic: thrown chairs do not push the character; autostep still ignores dynamic bodies.
