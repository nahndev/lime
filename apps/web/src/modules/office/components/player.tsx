'use client';

import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  RigidBody,
  useBeforePhysicsStep,
  useRapier,
  type RapierCollider,
  type RapierRigidBody,
} from '@react-three/rapier';
import { useEffect, useRef, useState } from 'react';
import { Plane, Vector3, type Group } from 'three';
import { useHeldChair } from '../hooks/use-held-chair';
import { usePressedKeys } from '../hooks/use-pressed-keys';
import { getMoveDirection } from '../lib/get-move-direction';
import { getThrowVelocity } from '../lib/get-throw-velocity';
import {
  AIM_MIN_DISTANCE,
  CAMERA_FOLLOW_SPEED,
  CAMERA_OFFSET,
  CHAIR_THROW_COOLDOWN,
  CHARACTER_HALF_HEIGHT,
  CHARACTER_RADIUS,
  CHARACTER_SPAWN,
  CHARACTER_SPEED,
  CHARACTER_TURN_SPEED,
  CONTROLLER_OFFSET,
  CONTROLLER_SNAP_DISTANCE,
  CONTROLLER_STEP_HEIGHT,
  GRAVITY,
  MAX_FRAME_DELTA,
} from '../office.constants';
import { ChibiCharacter } from './chibi-character';

const CAPSULE_CENTER_HEIGHT = CHARACTER_HALF_HEIGHT + CHARACTER_RADIUS;

type CharacterController = ReturnType<
  ReturnType<typeof useRapier>['world']['createCharacterController']
>;

const shortestAngle = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function Player() {
  const { world } = useRapier();
  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);
  const modelRef = useRef<Group>(null);
  const isMovingRef = useRef(false);
  const verticalVelocityRef = useRef(0);
  const pressedKeysRef = usePressedKeys();
  const [cameraTarget] = useState(() => new Vector3());
  const [cameraGoal] = useState(() => new Vector3());
  const [groundPlane] = useState(() => new Plane(new Vector3(0, 1, 0)));
  const [aimPoint] = useState(() => new Vector3());
  const aimYawRef = useRef(Math.PI);
  const controllerRef = useRef<CharacterController>(null);
  const physicsTimeRef = useRef(0);
  const lastThrowTimesRef = useRef(new Map<number, number>());
  const heldChairRef = useHeldChair({
    playerBodyRef: bodyRef,
    feetOffset: CAPSULE_CENTER_HEIGHT,
    aimYawRef,
  });

  useEffect(() => {
    const controller = world.createCharacterController(CONTROLLER_OFFSET);
    controller.enableSnapToGround(CONTROLLER_SNAP_DISTANCE);
    controller.enableAutostep(CONTROLLER_STEP_HEIGHT, CHARACTER_RADIUS, false);
    controllerRef.current = controller;
    return () => {
      controllerRef.current = null;
      world.removeCharacterController(controller);
    };
  }, [world]);

  // Fixed physics step: one move per step, never several per step or lost between steps.
  useBeforePhysicsStep(({ timestep }) => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const controller = controllerRef.current;
    if (!body || !collider || !controller) return;

    physicsTimeRef.current += timestep;
    const direction = getMoveDirection(pressedKeysRef.current);
    verticalVelocityRef.current =
      (controller.computedGrounded() ? 0 : verticalVelocityRef.current) + GRAVITY * timestep;
    const heldChair = heldChairRef.current;
    controller.computeColliderMovement(
      collider,
      {
        x: direction.x * CHARACTER_SPEED * timestep,
        y: verticalVelocityRef.current * timestep,
        z: direction.z * CHARACTER_SPEED * timestep,
      },
      undefined,
      undefined,
      (obstacle) => !heldChair || obstacle.parent()?.handle !== heldChair.handle,
    );
    if (direction.x !== 0 || direction.z !== 0) {
      for (let index = 0; index < controller.numComputedCollisions(); index++) {
        const hitBody = controller.computedCollision(index)?.collider?.parent();
        if (!hitBody?.isDynamic()) continue;

        const lastThrowTime = lastThrowTimesRef.current.get(hitBody.handle) ?? -Infinity;
        if (physicsTimeRef.current - lastThrowTime < CHAIR_THROW_COOLDOWN) continue;

        const { linear, angular } = getThrowVelocity(direction);
        hitBody.setLinvel(linear, true);
        hitBody.setAngvel(angular, true);
        lastThrowTimesRef.current.set(hitBody.handle, physicsTimeRef.current);
      }
    }

    const movement = controller.computedMovement();
    const position = body.translation();
    body.setNextKinematicTranslation({
      x: position.x + movement.x,
      y: position.y + movement.y,
      z: position.z + movement.z,
    });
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
      type="kinematicPosition"
      colliders={false}
      position={[CHARACTER_SPAWN.x, CHARACTER_SPAWN.y, CHARACTER_SPAWN.z]}
    >
      <CapsuleCollider ref={colliderRef} args={[CHARACTER_HALF_HEIGHT, CHARACTER_RADIUS]} />
      <group ref={modelRef} position={[0, -CAPSULE_CENTER_HEIGHT, 0]}>
        <ChibiCharacter isMovingRef={isMovingRef} />
      </group>
    </RigidBody>
  );
}
