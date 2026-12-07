'use client';

import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  interactionGroups,
  RigidBody,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from '@react-three/rapier';
import { useRef, useState, type RefObject } from 'react';
import { Plane, Vector3, type Group } from 'three';
import { useHeldChair } from '../hooks/use-held-chair';
import { useHoldZone } from '../hooks/use-hold-zone';
import { useJump } from '../hooks/use-jump';
import { usePressedKeys } from '../hooks/use-pressed-keys';
import { getMoveDirection } from '../lib/get-move-direction';
import { getMoveImpulse } from '../lib/get-move-impulse';
import {
  AIM_MIN_DISTANCE,
  CAMERA_FOLLOW_SPEED,
  CAMERA_OFFSET,
  CHARACTER_HALF_HEIGHT,
  CHARACTER_MASS,
  CHARACTER_RADIUS,
  CHARACTER_SPAWN,
  CHARACTER_TURN_SPEED,
  CollisionGroup,
  MAX_FRAME_DELTA,
} from '../office.constants';
import { ChibiCharacter } from './chibi-character';
import { HoldZone } from './hold-zone';

const CAPSULE_CENTER_HEIGHT = CHARACTER_HALF_HEIGHT + CHARACTER_RADIUS;
const PLAYER_COLLISION_GROUPS = interactionGroups(CollisionGroup.PLAYER);

const shortestAngle = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));

type PlayerProps = {
  holdableRef: RefObject<Set<number>>;
};

export function Player({ holdableRef }: PlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const modelRef = useRef<Group>(null);
  const isMovingRef = useRef(false);
  const pressedKeysRef = usePressedKeys();
  const [cameraTarget] = useState(() => new Vector3());
  const [cameraGoal] = useState(() => new Vector3());
  const [groundPlane] = useState(() => new Plane(new Vector3(0, 1, 0)));
  const [aimPoint] = useState(() => new Vector3());
  const aimYawRef = useRef(Math.PI);
  useHoldZone({ playerBodyRef: bodyRef, feetOffset: CAPSULE_CENTER_HEIGHT, holdableRef });
  useHeldChair({
    playerBodyRef: bodyRef,
    feetOffset: CAPSULE_CENTER_HEIGHT,
    aimYawRef,
    holdableRef,
  });
  const isJumpingRef = useJump({
    playerBodyRef: bodyRef,
    pressedKeysRef,
    feetOffset: CAPSULE_CENTER_HEIGHT,
  });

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

    cameraTarget.y += CAPSULE_CENTER_HEIGHT;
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
      position={[CHARACTER_SPAWN.x, CHARACTER_SPAWN.y, CHARACTER_SPAWN.z]}
    >
      <CapsuleCollider
        args={[CHARACTER_HALF_HEIGHT, CHARACTER_RADIUS]}
        mass={CHARACTER_MASS}
        friction={0}
        collisionGroups={PLAYER_COLLISION_GROUPS}
      />
      <group ref={modelRef} position={[0, -CAPSULE_CENTER_HEIGHT, 0]}>
        <ChibiCharacter isMovingRef={isMovingRef} isJumpingRef={isJumpingRef} />
      </group>
      <group position-y={-CAPSULE_CENTER_HEIGHT}>
        <HoldZone holdableRef={holdableRef} />
      </group>
    </RigidBody>
  );
}
