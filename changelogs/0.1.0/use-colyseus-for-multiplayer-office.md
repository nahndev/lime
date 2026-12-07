# Use Colyseus to let many people use the office at the same time

## Currently

- The office (`/office`, `apps/web/src/modules/office`) is single-player and runs fully in the browser: `OfficeScene` = `<Canvas>` + `<Physics>` (Rapier, `GRAVITY` -9.81) with `OfficeMap`, `OfficeInterior` (tables, chairs, small table, cafe counter from `lib/get-furniture-layout.ts`) and one `Player`.
- Each browser tab has its own copy of the world: the player, the furniture positions, holding / throwing (`hooks/use-held-chair.ts`) and jumping (`hooks/use-jump.ts`) are simulated locally and are lost on reload. Two people opening `/office` do not see each other, and furniture moved in one tab does not move in the other.
- The player is always the same chibi (`public/models/chibi.glb`), spawned at `CHARACTER_SPAWN` (-4.4, 1, 1.85); there is no notion of user, name or identity on the character, and no avatar for other people.
- The character's animation (`Idle` / `Walk` / `Jump`, `CharacterAnimation`) is driven from local refs (`isMovingRef`, jump state) only; nothing is sent anywhere.
- The API (`apps/api`, NestJS 12 on Express, port `3001`, global prefix `rest`, CORS enabled) is REST-only (`health`, `todo`): no WebSocket, gateway, or realtime server; no `colyseus` / `@colyseus/*` dependency in `apps/api` or `apps/web`. The web app has no realtime client either (TanStack Query + axios only).
- There is no shared package for messages / state schema between apps (`packages/` has only `constants`, `eslint-config`, `tsconfig`); `@lime/protocol` is referenced in `CLAUDE.md` but does not exist yet.
- Open points for the solution: which side owns the physics (server-authoritative Rapier vs. client-authoritative with sync), who owns a held / thrown piece of furniture, whether Colyseus runs inside the NestJS process or as its own app, room lifecycle (one shared office room vs. several), and reconnection.
- References:
  - Colyseus: https://docs.colyseus.io
  - Colyseus state sync (`@colyseus/schema`): https://docs.colyseus.io/state
  - Colyseus JS/TS client (`colyseus.js`): https://docs.colyseus.io/client
  - Previous tickets: `add-3d-office-room-with-throwable-furniture.md`, `make-chair-holdable-and-throwable.md`, `add-player-jump-onto-furniture.md`, `improve-hold-and-throw.md`

## Acceptance Criteria

- [x] Install and build new app for realtime
- [x] Allow multiple user play with room (authorization by localStorage)
- [x] Refactoring all code for multiple player cases

## Solutions

- [x] New app `apps/realtime` (`@lime/realtime`, ESM, `tsx watch` in dev, `tsc` build, port `PORT` / 2567): `@colyseus/core` + `@colyseus/ws-transport` 0.18 (not the `colyseus` bundle, which pulls auth, monitor, playground and Redis), state with `@colyseus/schema` 5 (`schema()` + `t.*`, no decorators), message validation with zod. Started by `pnpm dev` through Turborepo.
- [x] Room `office` (`OfficeRoom`, `OFFICE_MAX_CLIENTS` 50, joined with `joinOrCreate`): state `players` (by session id: `userId`, `name`, capsule center, `yaw`, `isMoving`, `isJumping`) and `furniture` (by layout index, added on first claim: `ownerId`, `isHeld`, position + quaternion). Shared names in `@lime/constants`: `OFFICE_ROOM_NAME`, `OfficeMessage` (`move`, `claim-furniture`, `sync-furniture`, `release-furniture`), `OfficeCloseCode.REPLACED` (4100, Colyseus uses 4000-4010), `OFFICE_PLAYER_NAME_MAX_LENGTH`.
- [x] Authorization by localStorage: the web app keeps a profile `{ userId (uuid), name }` under `lime.office.profile` (`useOfficeProfile`, `usehooks-ts`), asked once with `OfficeJoinForm` and renamable (`Change name`, same `userId`). It is the join options; `onAuth` validates it (`ServerError 525` + `ErrorCode.UNAUTHORIZED` otherwise). One character per user: a new tab kicks the previous session (`REPLACED`, the old tab shows `Play here`). A dropped connection can reconnect for `RECONNECTION_SECONDS` (15 s).
- [x] Players are client-authoritative: `usePlayerSync` sends `move` every `SYNC_INTERVAL` (0.05 s) when the pose changed (`isSameMove`). Other players (`RemotePlayer`, from `useRemotePlayers`) are kinematic capsules eased toward the synced pose (`REMOTE_FOLLOW_SPEED`, teleported beyond `REMOTE_TELEPORT_DISTANCE`), playing `Walk` / `Jump` from the synced flags; they only block the local player (`REMOTE_PLAYER_COLLISION_GROUPS`). Name tags above every character (`PlayerNameTag`). Players spawn within `CHARACTER_SPAWN_SPREAD` (1 m) of the spawn so they do not overlap.
- [x] Furniture has one simulating client at a time (`useFurnitureSync`, `canClaimFurniture` on the server): free furniture is simulated everywhere and claimed by the first client that holds it or moves it faster than `FURNITURE_CLAIM_MIN_SPEED`; the owner sends its pose (batched `sync-furniture`) and releases it once at rest (`FURNITURE_REST_SPEED` for `FURNITURE_REST_TIME`) and not held; on other clients it is kinematic and follows the synced pose (held: collides with nothing). A held piece cannot be taken; a moving one can only be taken by holding it. A player leaving frees their furniture where it is. Late joiners get the current poses; the room (and furniture layout) resets once empty.
- [x] Refactoring: furniture bodies carry their network id (`FurnitureUserData.id`, layout index), `useHeldChair` drops the held piece if another client wins it, `setCollisionGroups` / `shortestAngle` / `CHARACTER_CENTER_HEIGHT` shared, connection states (`OfficeSession`: connecting / failed + `Retry` / replaced), presence bar (name, online count).
- [x] Tests: `can-claim-furniture.spec.ts`, `office.room.spec.ts` (`@colyseus/testing`: auth, players, replaced session, move, furniture ownership, leave), `office-profile.test.ts`, `is-same-move.test.ts`.
