'use client';

import { useAfterPhysicsStep, type RapierRigidBody } from '@react-three/rapier';
import { OfficeMessage } from '@lime/constants';
import { useRef, type RefObject } from 'react';
import { isSameMove } from '../lib/is-same-move';
import { SYNC_INTERVAL } from '../office.constants';
import type { MoveMessage, OfficeRoom } from '../office.types';

type UsePlayerSyncOptions = {
  room: OfficeRoom;
  playerBodyRef: RefObject<RapierRigidBody | null>;
  aimYawRef: RefObject<number>;
  isMovingRef: RefObject<boolean>;
  isJumpingRef: RefObject<boolean>;
};

// Sends the local player's pose to the room every SYNC_INTERVAL, when it changed.
export function usePlayerSync({
  room,
  playerBodyRef,
  aimYawRef,
  isMovingRef,
  isJumpingRef,
}: UsePlayerSyncOptions) {
  const elapsedRef = useRef(0);
  const lastMoveRef = useRef<MoveMessage | null>(null);

  useAfterPhysicsStep(({ timestep }) => {
    elapsedRef.current += timestep;
    const body = playerBodyRef.current;
    if (!body || elapsedRef.current < SYNC_INTERVAL) return;
    elapsedRef.current = 0;

    const { x, y, z } = body.translation();
    const move: MoveMessage = {
      x,
      y,
      z,
      yaw: aimYawRef.current,
      isMoving: isMovingRef.current,
      isJumping: isJumpingRef.current,
    };
    if (isSameMove(lastMoveRef.current, move)) return;
    lastMoveRef.current = move;
    room.send(OfficeMessage.MOVE, move);
  });
}
