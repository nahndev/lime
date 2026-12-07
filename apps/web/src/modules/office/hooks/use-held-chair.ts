'use client';

import { useThree } from '@react-three/fiber';
import {
  interactionGroups,
  useBeforePhysicsStep,
  useRapier,
  type RapierRigidBody,
} from '@react-three/rapier';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Euler, Quaternion, Raycaster, Vector2, Vector3 } from 'three';
import { getThrowVelocity } from '../lib/get-throw-velocity';
import {
  CHAIR_HOLD_FOLLOW_SPEED,
  CHAIR_HOLD_HEIGHT,
  CollisionGroup,
  POINTER_RAY_LENGTH,
} from '../office.constants';

// Collides with nothing while carried, so it never pushes the player.
const HELD_COLLISION_GROUPS = interactionGroups(CollisionGroup.HELD, CollisionGroup.HELD);

const setCollisionGroups = (body: RapierRigidBody, groups: number) => {
  for (let index = 0; index < body.numColliders(); index++) {
    body.collider(index).setCollisionGroups(groups);
  }
};

type UseHeldChairOptions = {
  playerBodyRef: RefObject<RapierRigidBody | null>;
  // Feet height below the player body's origin.
  feetOffset: number;
  aimYawRef: RefObject<number>;
  holdableRef: RefObject<Set<number>>;
};

// Click a chair in the hold zone to carry it over the head; click again to throw it toward the aim.
export function useHeldChair({
  playerBodyRef,
  feetOffset,
  aimYawRef,
  holdableRef,
}: UseHeldChairOptions) {
  const { rapier, world } = useRapier();
  const { camera, gl } = useThree();
  const heldBodyRef = useRef<RapierRigidBody | null>(null);
  const heldGroupsRef = useRef(0);
  const [helpers] = useState(() => ({
    raycaster: new Raycaster(),
    pointer: new Vector2(),
    position: new Vector3(),
    target: new Vector3(),
    rotation: new Quaternion(),
    targetRotation: new Quaternion(),
    euler: new Euler(),
  }));

  useEffect(() => {
    const canvas = gl.domElement;

    const throwHeld = (body: RapierRigidBody) => {
      const yaw = aimYawRef.current;
      body.setBodyType(rapier.RigidBodyType.Dynamic, true);
      const { linear, angular } = getThrowVelocity(
        { x: Math.sin(yaw), z: Math.cos(yaw) },
        body.mass(),
      );
      setCollisionGroups(body, heldGroupsRef.current);
      body.setLinvel(linear, true);
      body.setAngvel(angular, true);
      heldBodyRef.current = null;
    };

    const getNearestHoldable = (player: RapierRigidBody) => {
      const feet = player.translation();
      let nearest: RapierRigidBody | null = null;
      let nearestDistance = Infinity;
      for (const handle of holdableRef.current) {
        const body = world.getRigidBody(handle);
        if (!body) continue;
        const chair = body.translation();
        const distance = Math.hypot(chair.x - feet.x, chair.z - feet.z);
        if (distance >= nearestDistance) continue;
        nearest = body;
        nearestDistance = distance;
      }
      return nearest;
    };

    // The clicked holdable chair, else the nearest one in the zone.
    const holdClicked = (event: PointerEvent) => {
      const player = playerBodyRef.current;
      if (!player || holdableRef.current.size === 0) return;

      const rect = canvas.getBoundingClientRect();
      helpers.pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      helpers.raycaster.setFromCamera(helpers.pointer, camera);
      const { origin, direction } = helpers.raycaster.ray;
      const hit = world.castRay(
        new rapier.Ray(origin, direction),
        POINTER_RAY_LENGTH,
        true,
        undefined,
        undefined,
        undefined,
        player,
      );
      const clicked = hit?.collider.parent();
      const body =
        clicked && holdableRef.current.has(clicked.handle) ? clicked : getNearestHoldable(player);
      if (!body) return;

      heldGroupsRef.current = body.collider(0).collisionGroups();
      setCollisionGroups(body, HELD_COLLISION_GROUPS);
      body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
      heldBodyRef.current = body;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const held = heldBodyRef.current;
      if (held) throwHeld(held);
      else holdClicked(event);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    return () => canvas.removeEventListener('pointerdown', onPointerDown);
  }, [aimYawRef, camera, gl, helpers, holdableRef, playerBodyRef, rapier, world]);

  useBeforePhysicsStep(({ timestep }) => {
    const held = heldBodyRef.current;
    const player = playerBodyRef.current;
    if (!held || !player) return;

    const feet = player.translation();
    const t = Math.min(1, timestep * CHAIR_HOLD_FOLLOW_SPEED);
    const { position, target, rotation, targetRotation, euler } = helpers;

    target.set(feet.x, feet.y - feetOffset + CHAIR_HOLD_HEIGHT, feet.z);
    position.copy(held.translation()).lerp(target, t);
    targetRotation.setFromEuler(euler.set(0, aimYawRef.current, 0));
    rotation.copy(held.rotation()).slerp(targetRotation, t);

    held.setNextKinematicTranslation(position);
    held.setNextKinematicRotation(rotation);
  });
}
