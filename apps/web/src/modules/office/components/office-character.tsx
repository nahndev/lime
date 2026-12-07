'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, useState, type RefObject } from 'react';
import { Plane, Vector3, type Group } from 'three';
import { shortestAngle } from '../lib/shortest-angle';
import {
  AIM_MIN_DISTANCE,
  CAMERA_FOLLOW_SPEED,
  CAMERA_OFFSET,
  CAMERA_TARGET_HEIGHT,
  CHARACTER_TURN_SPEED,
  FOLLOW_SPEED,
  MAX_FRAME_DELTA,
  TELEPORT_DISTANCE,
} from '../office.constants';
import type { OfficePlayerState } from '../office.types';
import { ChibiCharacter } from './chibi-character';
import { HoldZone } from './hold-zone';
import { PlayerNameTag } from './player-name-tag';

type OfficeCharacterProps = {
  // Live state object, updated by the room.
  player: OfficePlayerState;
  // Set for the local player: aims at the mouse, shows the hold zone and is followed by the camera.
  aimYawRef?: RefObject<number>;
};

// A player as simulated by the server, eased toward its synced pose.
export function OfficeCharacter({ player, aimYawRef }: OfficeCharacterProps) {
  const isSelf = aimYawRef !== undefined;
  const groupRef = useRef<Group>(null);
  const modelRef = useRef<Group>(null);
  const isMovingRef = useRef(false);
  const isJumpingRef = useRef(false);
  const isPlacedRef = useRef(false);
  const [helpers] = useState(() => ({
    target: new Vector3(),
    cameraTarget: new Vector3(),
    cameraGoal: new Vector3(),
    groundPlane: new Plane(new Vector3(0, 1, 0)),
    aimPoint: new Vector3(),
  }));

  useFrame(({ camera, pointer, raycaster }, frameDelta) => {
    const group = groupRef.current;
    const model = modelRef.current;
    if (!group || !model) return;

    const delta = Math.min(frameDelta, MAX_FRAME_DELTA);
    const { target, cameraTarget, cameraGoal, groundPlane, aimPoint } = helpers;
    const isFirstFrame = !isPlacedRef.current;
    isMovingRef.current = player.isMoving;
    isJumpingRef.current = player.isJumping;

    target.set(player.x, player.y, player.z);
    if (isFirstFrame || group.position.distanceTo(target) > TELEPORT_DISTANCE) {
      group.position.copy(target);
      isPlacedRef.current = true;
    } else {
      group.position.lerp(target, Math.min(1, delta * FOLLOW_SPEED));
    }

    let yaw = player.yaw;
    if (aimYawRef) {
      if (isFirstFrame) aimYawRef.current = player.yaw;
      // Face the point under the mouse on the ground at the feet; turned at once, not after the server.
      groundPlane.constant = -group.position.y;
      raycaster.setFromCamera(pointer, camera);
      if (
        raycaster.ray.intersectPlane(groundPlane, aimPoint) &&
        Math.hypot(aimPoint.x - group.position.x, aimPoint.z - group.position.z) > AIM_MIN_DISTANCE
      ) {
        aimYawRef.current = Math.atan2(aimPoint.x - group.position.x, aimPoint.z - group.position.z);
      }
      yaw = aimYawRef.current;

      cameraTarget.copy(group.position);
      cameraTarget.y += CAMERA_TARGET_HEIGHT;
      cameraGoal.copy(cameraTarget).add(CAMERA_OFFSET);
      if (isFirstFrame) camera.position.copy(cameraGoal);
      else camera.position.lerp(cameraGoal, Math.min(1, delta * CAMERA_FOLLOW_SPEED));
      camera.lookAt(cameraTarget);
    }
    model.rotation.y += shortestAngle(model.rotation.y, yaw) * Math.min(1, delta * CHARACTER_TURN_SPEED);
  });

  return (
    <group ref={groupRef}>
      <group ref={modelRef}>
        <ChibiCharacter isMovingRef={isMovingRef} isJumpingRef={isJumpingRef} />
      </group>
      {isSelf && <HoldZone player={player} />}
      <PlayerNameTag name={player.name} isSelf={isSelf} />
    </group>
  );
}
