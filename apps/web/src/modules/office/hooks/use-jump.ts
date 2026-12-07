'use client';

import { useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useRef, useState, type RefObject } from 'react';
import {
  GROUND_CHECK_HALF_HEIGHT,
  GROUND_CHECK_RADIUS,
  JUMP_BUFFER,
  JUMP_KEY,
  JUMP_MIN_AIR_TIME,
  JUMP_SPEED,
} from '../office.constants';

const IDENTITY_ROTATION = { x: 0, y: 0, z: 0, w: 1 };

type UseJumpOptions = {
  playerBodyRef: RefObject<RapierRigidBody | null>;
  pressedKeysRef: RefObject<Set<string>>;
  // Feet height below the player body's origin.
  feetOffset: number;
};

// Space jumps while standing on the floor or on furniture. Returns whether the player is in a jump.
export function useJump({ playerBodyRef, pressedKeysRef, feetOffset }: UseJumpOptions) {
  const { rapier, world } = useRapier();
  const [groundShape] = useState(
    () => new rapier.Cylinder(GROUND_CHECK_HALF_HEIGHT, GROUND_CHECK_RADIUS),
  );
  const physicsTimeRef = useRef(0);
  const jumpRequestTimeRef = useRef(-Infinity);
  const jumpStartTimeRef = useRef(-Infinity);
  const wasJumpKeyPressedRef = useRef(false);
  const isJumpingRef = useRef(false);

  const isGrounded = (player: RapierRigidBody) => {
    const center = player.translation();
    let isTouching = false;
    world.intersectionsWithShape(
      { x: center.x, y: center.y - feetOffset, z: center.z },
      IDENTITY_ROTATION,
      groundShape,
      () => {
        isTouching = true;
        return false;
      },
      rapier.QueryFilterFlags.EXCLUDE_SENSORS | rapier.QueryFilterFlags.EXCLUDE_KINEMATIC,
      undefined,
      undefined,
      player,
    );
    return isTouching;
  };

  useBeforePhysicsStep(({ timestep }) => {
    const player = playerBodyRef.current;
    if (!player) return;

    const time = (physicsTimeRef.current += timestep);
    const isJumpKeyPressed = pressedKeysRef.current.has(JUMP_KEY);
    if (isJumpKeyPressed && !wasJumpKeyPressedRef.current) jumpRequestTimeRef.current = time;
    wasJumpKeyPressedRef.current = isJumpKeyPressed;

    const isInAir = time - jumpStartTimeRef.current < JUMP_MIN_AIR_TIME;
    const isOnGround = !isInAir && isGrounded(player);
    if (isOnGround) isJumpingRef.current = false;
    if (!isOnGround || time - jumpRequestTimeRef.current > JUMP_BUFFER) return;

    const velocity = player.linvel();
    player.setLinvel({ x: velocity.x, y: JUMP_SPEED, z: velocity.z }, true);
    jumpRequestTimeRef.current = -Infinity;
    jumpStartTimeRef.current = time;
    isJumpingRef.current = true;
  });

  return isJumpingRef;
}
