# Add 3D office room with throwable furniture

## Currently

- Lime is a tools collection for office employees; the web app (`apps/web`) has only the `todo` module (`/todo` Daily, `/todo/list` List) and the sidebar (`shared/components/app-sidebar.tsx`) has only the `Todo` group.
- There is no `3D` feature: no route, no module in `apps/web/src/modules`, no sidebar entry.
- The web app has no 3D rendering or physics dependencies: `three.js` and `rapier` (`@dimforge/rapier3d-compat`) are not installed in `apps/web/package.json`.
- Requested: a new `3D` feature showing an office room (floor, walls, desk, chair, cabinet, monitor, ...) where the user can pick up and throw the furniture, with physics (gravity, collisions with walls/floor/other furniture) handled by Rapier and rendering by three.js.
- References:
  - three.js: https://threejs.org
  - Rapier (JS): https://rapier.rs/docs/user_guides/javascript/getting_started_js

## Acceptance Criteria

- [x] Add new menu /office
- [x] Install and setup for three-js and rapier
- [x] Map with model in `./floor.glb` (move to correct folder)
- [x] Build model for character, with chibi style
- [x] Make character movable in map

## Solutions

- [x] Dependencies (web): `three` + `@types/three`, React Three Fiber (`@react-three/fiber`), `@react-three/drei` (`useGLTF`), `@react-three/rapier` (Rapier physics as components, WASM inlined, no bundler config).
- [x] Route `app/office` (layout with `AppSidebar` + page) and sidebar group `Office` → `/office`.
- [x] Module `modules/office`, exposed through `index.ts` (`OfficePage`). `OfficeCanvas` loads `OfficeScene` with `next/dynamic` (`ssr: false`), so three / Rapier / the GLB load after the page shell. `OfficeScene` = `<Canvas>` (lights, PCF shadows) + `<Physics>`.
- [x] Map (`OfficeMap`): `floor.glb` moved to `apps/web/public/models/floor.glb`, loaded with `useGLTF`. `lib/get-map-colliders.ts` computes one cuboid per mesh (floor, walls, glass, columns), oriented like the mesh, plus a ground slab, rendered as fixed `<CuboidCollider>`s. Not using `colliders="cuboid"`: it misplaces rotated meshes whose geometry is off-center (45° / 60° walls and glass).
- [x] Character (`ChibiCharacter`): chibi built from R3F primitives with toon materials (big head, hair, eyes, cheeks, short body and limbs); walk cycle (limb swing, body bob) in `useFrame` while moving.
- [x] Movement (`Player`): kinematic `<RigidBody>` + `<CapsuleCollider>`, moved by Rapier's `KinematicCharacterController` (gravity, snap to ground, autostep, slides along walls). `W A S D` / arrow keys (`hooks/use-pressed-keys.ts`, prevents arrow-key page scroll; `lib/get-move-direction.ts`, normalized diagonal). Character turns toward the direction, camera follows from above-behind.
- [x] Not in scope: picking up / throwing furniture (title of this ticket); the acceptance criteria above cover only map + character.
