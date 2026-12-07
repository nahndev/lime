'use client';

import { OfficeMessage } from '@lime/constants';
import { useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useRef, useState, type RefObject } from 'react';
import { Quaternion, Vector3 } from 'three';
import {
  FURNITURE_COLLISION_GROUPS,
  HELD_COLLISION_GROUPS,
  setCollisionGroups,
} from '../lib/collision-groups';
import { getFurnitureId } from '../lib/get-furniture-id';
import {
  FURNITURE_CLAIM_MIN_SPEED,
  FURNITURE_REQUEST_RETRY,
  FURNITURE_REST_SPEED,
  FURNITURE_REST_TIME,
  REMOTE_FOLLOW_SPEED,
  REMOTE_TELEPORT_DISTANCE,
  SYNC_INTERVAL,
} from '../office.constants';
import type {
  FurniturePose,
  FurnitureUpdateMessage,
  OfficeFurnitureState,
  OfficeRoom,
} from '../office.types';

const ZERO = { x: 0, y: 0, z: 0 };

const getPose = (body: RapierRigidBody): FurniturePose => {
  const { x, y, z } = body.translation();
  const rotation = body.rotation();
  return { x, y, z, qx: rotation.x, qy: rotation.y, qz: rotation.z, qw: rotation.w };
};

const getSpeed = ({ x, y, z }: { x: number; y: number; z: number }) => Math.hypot(x, y, z);

const placeAt = (body: RapierRigidBody, pose: FurniturePose) => {
  body.setTranslation({ x: pose.x, y: pose.y, z: pose.z }, true);
  body.setRotation({ x: pose.qx, y: pose.qy, z: pose.qz, w: pose.qw }, true);
  body.setLinvel(ZERO, true);
  body.setAngvel(ZERO, true);
};

type UseFurnitureSyncOptions = {
  room: OfficeRoom;
  // Ids of the furniture simulated by another client, kinematic here; read by `useHeldChair`.
  remoteIdsRef: RefObject<Set<number>>;
};

// Each piece of furniture is simulated by one client at a time, its owner in the room state:
// - free (no owner): simulated everywhere, at rest; the first client to move or hold it claims it;
// - owned by this client: sends its pose every SYNC_INTERVAL, releases it once at rest and not held;
// - owned by another client: kinematic, eased toward the synced pose.
export function useFurnitureSync({ room, remoteIdsRef }: UseFurnitureSyncOptions) {
  const { rapier, world } = useRapier();
  const timeRef = useRef(0);
  const lastSyncTimeRef = useRef(0);
  const [tracking] = useState(() => ({
    // Ids already stepped once, so the room's snapshot is applied only on the first step.
    seenIds: new Set<number>(),
    remoteHeld: new Map<number, boolean>(),
    restTimes: new Map<number, number>(),
    requestTimes: new Map<number, number>(),
    position: new Vector3(),
    target: new Vector3(),
    rotation: new Quaternion(),
    targetRotation: new Quaternion(),
  }));

  useBeforePhysicsStep(({ timestep }) => {
    const time = (timeRef.current += timestep);
    const isSyncDue = time - lastSyncTimeRef.current >= SYNC_INTERVAL;
    const updates: FurnitureUpdateMessage[] = [];
    const remoteIds = remoteIdsRef.current;
    const { seenIds, remoteHeld, restTimes, requestTimes } = tracking;

    const canRequest = (id: number) =>
      time - (requestTimes.get(id) ?? -Infinity) >= FURNITURE_REQUEST_RETRY;
    const request = (type: OfficeMessage, message: FurniturePose & { id: number; isHeld?: boolean }) => {
      requestTimes.set(message.id, time);
      room.send(type, message);
    };

    const follow = (
      body: RapierRigidBody,
      id: number,
      state: OfficeFurnitureState,
      isFirstStep: boolean,
    ) => {
      if (!remoteIds.has(id)) {
        remoteIds.add(id);
        restTimes.delete(id);
        body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
      }
      if (remoteHeld.get(id) !== state.isHeld) {
        setCollisionGroups(body, state.isHeld ? HELD_COLLISION_GROUPS : FURNITURE_COLLISION_GROUPS);
        remoteHeld.set(id, state.isHeld);
      }

      const { position, target, rotation, targetRotation } = tracking;
      target.set(state.x, state.y, state.z);
      targetRotation.set(state.qx, state.qy, state.qz, state.qw);
      position.copy(body.translation());
      if (isFirstStep || position.distanceTo(target) > REMOTE_TELEPORT_DISTANCE) {
        placeAt(body, state);
        return;
      }
      const t = Math.min(1, timestep * REMOTE_FOLLOW_SPEED);
      body.setNextKinematicTranslation(position.lerp(target, t));
      body.setNextKinematicRotation(rotation.copy(body.rotation()).slerp(targetRotation, t));
    };

    const isResting = (body: RapierRigidBody, id: number) => {
      const isSlow =
        getSpeed(body.linvel()) < FURNITURE_REST_SPEED &&
        getSpeed(body.angvel()) < FURNITURE_REST_SPEED;
      const restTime = isSlow ? (restTimes.get(id) ?? 0) + timestep : 0;
      restTimes.set(id, restTime);
      return body.isSleeping() || restTime >= FURNITURE_REST_TIME;
    };

    world.forEachRigidBody((body) => {
      const id = getFurnitureId(body);
      if (id === undefined) return;
      const state = room.state.furniture.get(String(id));
      const ownerId = state?.ownerId ?? '';
      const isFirstStep = !seenIds.has(id);
      seenIds.add(id);

      if (state && ownerId && ownerId !== room.sessionId) {
        follow(body, id, state, isFirstStep);
        return;
      }

      // Back to the local simulation, from the last synced pose.
      if (remoteIds.has(id)) {
        remoteIds.delete(id);
        remoteHeld.delete(id);
        body.setBodyType(rapier.RigidBodyType.Dynamic, true);
        setCollisionGroups(body, FURNITURE_COLLISION_GROUPS);
        if (state) placeAt(body, state);
      } else if (state && isFirstStep) {
        placeAt(body, state);
      }

      // A kinematic body that is not remote is the one the local player holds.
      const isHeld = body.isKinematic();

      if (ownerId === room.sessionId) {
        if (!isHeld && isResting(body, id)) {
          if (canRequest(id)) request(OfficeMessage.RELEASE_FURNITURE, { id, ...getPose(body) });
          return;
        }
        if (isSyncDue) updates.push({ id, isHeld, ...getPose(body) });
        return;
      }

      restTimes.delete(id);
      const isMoving = body.isDynamic() && getSpeed(body.linvel()) > FURNITURE_CLAIM_MIN_SPEED;
      if ((isHeld || isMoving) && canRequest(id)) {
        request(OfficeMessage.CLAIM_FURNITURE, { id, isHeld, ...getPose(body) });
      }
    });

    if (!isSyncDue) return;
    lastSyncTimeRef.current = time;
    if (updates.length > 0) room.send(OfficeMessage.SYNC_FURNITURE, { items: updates });
  });
}
