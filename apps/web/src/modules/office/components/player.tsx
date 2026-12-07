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
import { Vector3, type Group } from 'three';
import { usePressedKeys } from '../hooks/use-pressed-keys';
import { getMoveDirection } from '../lib/get-move-direction';
import {
  CAMERA_FOLLOW_SPEED,
  CAMERA_OFFSET,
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
  const controllerRef = useRef<CharacterController>(null);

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

    const direction = getMoveDirection(pressedKeysRef.current);
    verticalVelocityRef.current =
      (controller.computedGrounded() ? 0 : verticalVelocityRef.current) + GRAVITY * timestep;
    controller.computeColliderMovement(collider, {
      x: direction.x * CHARACTER_SPEED * timestep,
      y: verticalVelocityRef.current * timestep,
      z: direction.z * CHARACTER_SPEED * timestep,
    });
    const movement = controller.computedMovement();
    const position = body.translation();
    body.setNextKinematicTranslation({
      x: position.x + movement.x,
      y: position.y + movement.y,
      z: position.z + movement.z,
    });
  });

  // Runs after <Physics> (updatePriority -1) has placed the interpolated body for this frame.
  useFrame(({ camera }, frameDelta) => {
    const model = modelRef.current;
    if (!model) return;

    const delta = Math.min(frameDelta, MAX_FRAME_DELTA);
    const direction = getMoveDirection(pressedKeysRef.current);
    const isMoving = direction.x !== 0 || direction.z !== 0;
    isMovingRef.current = isMoving;

    if (isMoving) {
      const targetYaw = Math.atan2(direction.x, direction.z);
      model.rotation.y +=
        shortestAngle(model.rotation.y, targetYaw) * Math.min(1, delta * CHARACTER_TURN_SPEED);
    }

    model.getWorldPosition(cameraTarget);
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
