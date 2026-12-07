# Use skinned model with skeleton for character

## Currently

- The office character (`apps/web/src/modules/office/components/chibi-character.tsx`) is built from R3F primitives (capsules, spheres) with toon materials; there is no model file and no skeleton.
- The walk cycle is hand-coded in `useFrame`: limb groups swing and the body bobs while `isMovingRef` is `true`; there is no idle, run or other animation.
- A skinned model already exists but is not used: `apps/web/public/models/chibi.glb` (~730 KB), 1 mesh, 1 skin with 21 joints (`root`, `hips`, `spine`, `chest`, `neck`, `head`, `ahoge`, `eyeL`/`eyeR`, `upperArm`/`lowerArm`/`hand` L/R, `upperLeg`/`lowerLeg`/`foot` L/R) and 5 animation clips: `Idle`, `Walk`, `Run`, `Wave`, `Jump`.
- `Player` (`components/player.tsx`) renders `ChibiCharacter` inside a kinematic `<RigidBody>` + `<CapsuleCollider>`; the current character is about 1.15 m tall with its origin at the feet, facing +Z. The GLB's scale, origin and facing direction have not been checked against this.
- References:
  - drei `useGLTF` / `useAnimations`: https://drei.docs.pmnd.rs/loaders/gltf-use-gltf, https://drei.docs.pmnd.rs/abstractions/use-animations
  - three.js `SkinnedMesh` / `AnimationMixer`: https://threejs.org/docs/#api/en/objects/SkinnedMesh, https://threejs.org/docs/#api/en/animation/AnimationMixer

## Acceptance Criteria

- [x] Character is rendered from `chibi.glb` (skinned mesh + skeleton) instead of R3F primitives
- [x] Plays `Idle` when standing and `Walk` while moving, with a smooth transition between them
- [x] Model fits the existing capsule collider (height, feet on the ground, facing the move direction) and casts shadows

## Solutions

- [x] Checked `chibi.glb`: ~1.75 m tall, origin at the feet, faces +Z (eyes at +Z), vertex colors (no textures), clips animate only `hips` vertically (no horizontal root motion), so `Player` keeps moving the body.
- [x] `ChibiCharacter` loads the model with `useGLTF` (preloaded), clones it with `SkeletonUtils.clone` (each instance keeps its own skeleton), sets `castShadow`, and scales it by `CHARACTER_MODEL_SCALE = 0.65` to the capsule height (~1.14 m). Capsule and `Player` unchanged.
- [x] Animations via drei `useAnimations`: each frame picks `Walk` / `Idle` from `isMovingRef`; on change, `reset().fadeIn()` the next action and `fadeOut()` the current one (`CHARACTER_ANIMATION_FADE = 0.2` s).
- [x] Clip names as `CharacterAnimation` in `office.constants.ts`; `Run`, `Wave`, `Jump` are declared but not used yet.
- [x] Hand-coded primitives and walk cycle removed.
- [x] Fix stutter while moving: Rapier's `KinematicCharacterController` cancelled ~7% of steps (0 movement) on the floor collider, a thin cuboid rotated -90° about X. `getMapColliders` now builds a world-aligned cuboid for meshes turned by multiples of 90°; only angled walls / glass keep a rotated cuboid (`get-map-colliders.test.ts`).
