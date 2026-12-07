'use client';

import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  RigidBody,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from '@react-three/rapier';
import { useRef, useState, type RefObject } from 'react';
import { Plane, Vector3, type Group } from 'three';
import { useHeldChair } from '../hooks/use-held-chair';
import { useHoldZone } from '../hooks/use-hold-zone';
import { useJump } from '../hooks/use-jump';
import { usePlayerSync } from '../hooks/use-player-sync';
import { usePressedKeys } from '../hooks/use-pressed-keys';
import { PLAYER_COLLISION_GROUPS } from '../lib/collision-groups';
import { getMoveDirection } from '../lib/get-move-direction';
import { getMoveImpulse } from '../lib/get-move-impulse';
import { shortestAngle } from '../lib/shortest-angle';
import {
  AIM_MIN_DISTANCE,
  CAMERA_FOLLOW_SPEED,
  CAMERA_OFFSET,
  CHARACTER_CENTER_HEIGHT,
  CHARACTER_HALF_HEIGHT,
  CHARACTER_MASS,
  CHARACTER_RADIUS,
  CHARACTER_SPAWN,
  CHARACTER_SPAWN_SPREAD,
  CHARACTER_TURN_SPEED,
  MAX_FRAME_DELTA,
} from '../office.constants';
import type { OfficeRoom } from '../office.types';
import { ChibiCharacter } from './chibi-character';
import { HoldZone } from './hold-zone';
import { PlayerNameTag } from './player-name-tag';

const getSpawnPosition = (): [number, number, number] => {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * CHARACTER_SPAWN_SPREAD;
  return [
    CHARACTER_SPAWN.x + Math.sin(angle) * distance,
    CHARACTER_SPAWN.y,
    CHARACTER_SPAWN.z + Math.cos(angle) * distance,
  ];
};

type PlayerProps = {
  room: OfficeRoom;
  name: string;
  holdableRef: RefObject<Set<number>>;
  remoteIdsRef: RefObject<Set<number>>;
};

// The local player: simulated here, its pose sent to the room.
export function Player({ room, name, holdableRef, remoteIdsRef }: PlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const modelRef = useRef<Group>(null);
  const isMovingRef = useRef(false);
  const pressedKeysRef = usePressedKeys();
  const [cameraTarget] = useState(() => new Vector3());
  const [cameraGoal] = useState(() => new Vector3());
  const [groundPlane] = useState(() => new Plane(new Vector3(0, 1, 0)));
  const [aimPoint] = useState(() => new Vector3());
  const [spawnPosition] = useState(getSpawnPosition);
  const aimYawRef = useRef(Math.PI);
  useHoldZone({ playerBodyRef: bodyRef, feetOffset: CHARACTER_CENTER_HEIGHT, holdableRef });
  useHeldChair({
    playerBodyRef: bodyRef,
    feetOffset: CHARACTER_CENTER_HEIGHT,
    aimYawRef,
    holdableRef,
    remoteIdsRef,
  });
  const isJumpingRef = useJump({
    playerBodyRef: bodyRef,
    pressedKeysRef,
    feetOffset: CHARACTER_CENTER_HEIGHT,
  });
  usePlayerSync({ room, playerBodyRef: bodyRef, aimYawRef, isMovingRef, isJumpingRef });

  // Rapier resolves gravity and contacts; the horizontal movement is a capped force (see getMoveImpulse).
  useBeforePhysicsStep(({ timestep }) => {
    const body = bodyRef.current;
    if (!body) return;

    const direction = getMoveDirection(pressedKeysRef.current);
    const impulse = getMoveImpulse(direction, body.linvel(), body.mass(), timestep);
    body.applyImpulse({ x: impulse.x, y: 0, z: impulse.z }, true);
  });

  // Runs after <Physics> (updatePriority -1) has placed the interpolated body for this frame.
  useFrame(({ camera, pointer, raycaster }, frameDelta) => {
    const model = modelRef.current;
    if (!model) return;

    const delta = Math.min(frameDelta, MAX_FRAME_DELTA);
    const direction = getMoveDirection(pressedKeysRef.current);
    const isMoving = direction.x !== 0 || direction.z !== 0;
    isMovingRef.current = isMoving;

    model.getWorldPosition(cameraTarget);

    // Face the point under the mouse on the ground at the player's feet.
    groundPlane.constant = -cameraTarget.y;
    raycaster.setFromCamera(pointer, camera);
    if (
      raycaster.ray.intersectPlane(groundPlane, aimPoint) &&
      Math.hypot(aimPoint.x - cameraTarget.x, aimPoint.z - cameraTarget.z) > AIM_MIN_DISTANCE
    ) {
      aimYawRef.current = Math.atan2(aimPoint.x - cameraTarget.x, aimPoint.z - cameraTarget.z);
    }
    model.rotation.y +=
      shortestAngle(model.rotation.y, aimYawRef.current) * Math.min(1, delta * CHARACTER_TURN_SPEED);

    cameraTarget.y += CHARACTER_CENTER_HEIGHT;
    cameraGoal.copy(cameraTarget).add(CAMERA_OFFSET);
    camera.position.lerp(cameraGoal, Math.min(1, delta * CAMERA_FOLLOW_SPEED));
    camera.lookAt(cameraTarget);
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      colliders={false}
      enabledRotations={[false, false, false]}
      canSleep={false}
      ccd
      position={spawnPosition}
    >
      <CapsuleCollider
        args={[CHARACTER_HALF_HEIGHT, CHARACTER_RADIUS]}
        mass={CHARACTER_MASS}
        friction={0}
        collisionGroups={PLAYER_COLLISION_GROUPS}
      />
      <group ref={modelRef} position={[0, -CHARACTER_CENTER_HEIGHT, 0]}>
        <ChibiCharacter isMovingRef={isMovingRef} isJumpingRef={isJumpingRef} />
      </group>
      <group position-y={-CHARACTER_CENTER_HEIGHT}>
        <HoldZone holdableRef={holdableRef} />
      </group>
      <PlayerNameTag name={name} isSelf />
    </RigidBody>
  );
}
