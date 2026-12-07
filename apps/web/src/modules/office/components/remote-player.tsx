'use client';

import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  RigidBody,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from '@react-three/rapier';
import { useRef, useState } from 'react';
import { Vector3, type Group } from 'three';
import { REMOTE_PLAYER_COLLISION_GROUPS } from '../lib/collision-groups';
import { shortestAngle } from '../lib/shortest-angle';
import {
  CHARACTER_CENTER_HEIGHT,
  CHARACTER_HALF_HEIGHT,
  CHARACTER_RADIUS,
  CHARACTER_TURN_SPEED,
  MAX_FRAME_DELTA,
  REMOTE_FOLLOW_SPEED,
  REMOTE_TELEPORT_DISTANCE,
} from '../office.constants';
import type { OfficePlayerState } from '../office.types';
import { ChibiCharacter } from './chibi-character';
import { PlayerNameTag } from './player-name-tag';

type RemotePlayerProps = {
  // Live state object, updated by the room.
  player: OfficePlayerState;
};

// Another player, simulated by their own client: a kinematic body eased toward the synced pose.
export function RemotePlayer({ player }: RemotePlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const modelRef = useRef<Group>(null);
  const isMovingRef = useRef(false);
  const isJumpingRef = useRef(false);
  const isPlacedRef = useRef(false);
  const [helpers] = useState(() => ({ position: new Vector3(), target: new Vector3() }));

  useBeforePhysicsStep(({ timestep }) => {
    const body = bodyRef.current;
    if (!body) return;

    const { position, target } = helpers;
    target.set(player.x, player.y, player.z);
    position.copy(body.translation());
    if (!isPlacedRef.current || position.distanceTo(target) > REMOTE_TELEPORT_DISTANCE) {
      body.setTranslation(target, true);
      isPlacedRef.current = true;
      return;
    }
    body.setNextKinematicTranslation(position.lerp(target, Math.min(1, timestep * REMOTE_FOLLOW_SPEED)));
  });

  useFrame((_, frameDelta) => {
    isMovingRef.current = player.isMoving;
    isJumpingRef.current = player.isJumping;
    const model = modelRef.current;
    if (!model) return;
    const delta = Math.min(frameDelta, MAX_FRAME_DELTA);
    model.rotation.y +=
      shortestAngle(model.rotation.y, player.yaw) * Math.min(1, delta * CHARACTER_TURN_SPEED);
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[player.x, player.y, player.z]}
    >
      <CapsuleCollider
        args={[CHARACTER_HALF_HEIGHT, CHARACTER_RADIUS]}
        collisionGroups={REMOTE_PLAYER_COLLISION_GROUPS}
      />
      <group ref={modelRef} position={[0, -CHARACTER_CENTER_HEIGHT, 0]}>
        <ChibiCharacter isMovingRef={isMovingRef} isJumpingRef={isJumpingRef} />
      </group>
      <PlayerNameTag name={player.name} />
    </RigidBody>
  );
}
