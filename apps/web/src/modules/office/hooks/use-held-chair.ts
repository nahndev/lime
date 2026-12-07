'use client';

import { useThree } from '@react-three/fiber';
import { useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Euler, Quaternion, Raycaster, Vector2, Vector3 } from 'three';
import {
  FURNITURE_COLLISION_GROUPS,
  HELD_COLLISION_GROUPS,
  setCollisionGroups,
  THROWN_COLLISION_GROUPS,
} from '../lib/collision-groups';
import { getFurnitureId } from '../lib/get-furniture-id';
import { getHoldTarget, HoldPose } from '../lib/get-hold-target';
import { getThrowVelocity } from '../lib/get-throw-velocity';
import {
  HOLD_FOLLOW_SPEED,
  THROW_WINDUP_TIME,
  POINTER_RAY_LENGTH,
} from '../office.constants';
import type { FurnitureUserData } from '../office.types';

type UseHeldChairOptions = {
  playerBodyRef: RefObject<RapierRigidBody | null>;
  // Feet height below the player body's origin.
  feetOffset: number;
  aimYawRef: RefObject<number>;
  holdableRef: RefObject<Set<number>>;
  // Furniture simulated by another client (see `useFurnitureSync`).
  remoteIdsRef: RefObject<Set<number>>;
};

const getHalfDepth = (body: RapierRigidBody) =>
  (body.userData as Partial<FurnitureUserData> | undefined)?.halfDepth ?? 0;

// Click a holdable object to carry it in front of the player; click again to swing it over the head and
// throw it toward the aim.
export function useHeldChair({
  playerBodyRef,
  feetOffset,
  aimYawRef,
  holdableRef,
  remoteIdsRef,
}: UseHeldChairOptions) {
  const { rapier, world } = useRapier();
  const { camera, gl } = useThree();
  const heldBodyRef = useRef<RapierRigidBody | null>(null);
  const thrownBodiesRef = useRef(new Set<RapierRigidBody>());
  const physicsTimeRef = useRef(0);
  // Physics time when the throw was clicked; null while just holding.
  const windupStartRef = useRef<number | null>(null);
  const [helpers] = useState(() => ({
    raycaster: new Raycaster(),
    pointer: new Vector2(),
    position: new Vector3(),
    target: new Vector3(),
    rotation: new Quaternion(),
    targetRotation: new Quaternion(),
    euler: new Euler(),
  }));

  const throwHeld = (body: RapierRigidBody) => {
    const yaw = aimYawRef.current;
    body.setBodyType(rapier.RigidBodyType.Dynamic, true);
    const { linear, angular } = getThrowVelocity(
      { x: Math.sin(yaw), z: Math.cos(yaw) },
      body.mass(),
    );
    setCollisionGroups(body, THROWN_COLLISION_GROUPS);
    thrownBodiesRef.current.add(body);
    body.setLinvel(linear, true);
    body.setAngvel(angular, true);
    heldBodyRef.current = null;
    windupStartRef.current = null;
  };

  useEffect(() => {
    const canvas = gl.domElement;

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

      thrownBodiesRef.current.delete(body);
      setCollisionGroups(body, HELD_COLLISION_GROUPS);
      body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
      heldBodyRef.current = body;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (!heldBodyRef.current) holdClicked(event);
      else if (windupStartRef.current === null) windupStartRef.current = physicsTimeRef.current;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    return () => canvas.removeEventListener('pointerdown', onPointerDown);
  }, [aimYawRef, camera, gl, helpers, holdableRef, playerBodyRef, rapier, world]);

  // Overlaps any non-fixed collider (furniture, player) other than its own.
  const isOverlapping = (body: RapierRigidBody) => {
    for (let index = 0; index < body.numColliders(); index++) {
      const collider = body.collider(index);
      let isTouching = false;
      world.intersectionsWithShape(
        collider.translation(),
        collider.rotation(),
        collider.shape,
        () => {
          isTouching = true;
          return false;
        },
        rapier.QueryFilterFlags.EXCLUDE_FIXED | rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        body,
      );
      if (isTouching) return true;
    }
    return false;
  };

  useBeforePhysicsStep(({ timestep }) => {
    physicsTimeRef.current += timestep;

    // A thrown object collides with furniture and the player again only once it is clear of them,
    // so Rapier never pushes overlapping bodies apart.
    for (const body of thrownBodiesRef.current) {
      if (isOverlapping(body)) continue;
      setCollisionGroups(body, FURNITURE_COLLISION_GROUPS);
      thrownBodiesRef.current.delete(body);
    }

    const held = heldBodyRef.current;
    const player = playerBodyRef.current;
    if (!held || !player) return;

    // Another player got it first: it now follows their pose.
    const heldId = getFurnitureId(held);
    if (heldId !== undefined && remoteIdsRef.current.has(heldId)) {
      heldBodyRef.current = null;
      windupStartRef.current = null;
      return;
    }

    const windupStart = windupStartRef.current;
    if (windupStart !== null && physicsTimeRef.current - windupStart >= THROW_WINDUP_TIME) {
      throwHeld(held);
      return;
    }

    const center = player.translation();
    const feet = { x: center.x, y: center.y - feetOffset, z: center.z };
    const pose = windupStart === null ? HoldPose.FRONT : HoldPose.OVERHEAD;
    const t = Math.min(1, timestep * HOLD_FOLLOW_SPEED);
    const { position, target, rotation, targetRotation, euler } = helpers;

    target.copy(getHoldTarget(feet, aimYawRef.current, getHalfDepth(held), pose));
    position.copy(held.translation()).lerp(target, t);
    targetRotation.setFromEuler(euler.set(0, aimYawRef.current, 0));
    rotation.copy(held.rotation()).slerp(targetRotation, t);

    held.setNextKinematicTranslation(position);
    held.setNextKinematicRotation(rotation);
  });
}
