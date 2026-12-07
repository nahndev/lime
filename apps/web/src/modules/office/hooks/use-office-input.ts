'use client';

import { OfficeMessage } from '@lime/constants';
import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Raycaster, Vector2, type Object3D } from 'three';
import { getMoveDirection, type MoveDirection } from '../lib/get-move-direction';
import { isSameInput } from '../lib/is-same-input';
import { AIM_SEND_INTERVAL, JUMP_KEY } from '../office.constants';
import type { FurnitureUserData, InputMessage, InteractMessage, OfficeRoom } from '../office.types';
import { usePressedKeys } from './use-pressed-keys';

const getFurnitureId = (object: Object3D | null): number | undefined => {
  for (let current = object; current; current = current.parent) {
    const id = (current.userData as Partial<FurnitureUserData>).furnitureId;
    if (id !== undefined) return id;
  }
  return undefined;
};

type UseOfficeInputOptions = {
  room: OfficeRoom;
  // Aim of the local character, updated from the mouse by `OfficeCharacter`.
  aimYawRef: RefObject<number>;
};

// The client only sends input; the server simulates. Move keys are sent as soon as they change, the aim at
// most every AIM_SEND_INTERVAL, Space as a jump, a left click as an interaction (hold, or throw if holding).
export function useOfficeInput({ room, aimYawRef }: UseOfficeInputOptions) {
  const { camera, gl, scene } = useThree();
  const directionRef = useRef<MoveDirection>({ x: 0, z: 0 });
  const lastInputRef = useRef<InputMessage | null>(null);
  const lastAimTimeRef = useRef(0);
  const [helpers] = useState(() => ({ raycaster: new Raycaster(), pointer: new Vector2() }));

  const sendInput = useCallback(() => {
    const input: InputMessage = { ...directionRef.current, yaw: aimYawRef.current };
    if (isSameInput(lastInputRef.current, input)) return;
    lastInputRef.current = input;
    room.send(OfficeMessage.INPUT, input);
  }, [aimYawRef, room]);

  usePressedKeys((pressedKeys, pressedCode) => {
    if (pressedCode === JUMP_KEY) room.send(OfficeMessage.JUMP);
    directionRef.current = getMoveDirection(pressedKeys);
    sendInput();
  });

  useFrame(({ clock }) => {
    if (clock.elapsedTime - lastAimTimeRef.current < AIM_SEND_INTERVAL) return;
    lastAimTimeRef.current = clock.elapsedTime;
    sendInput();
  });

  // The furniture under the mouse, if it is the first thing hit; the server falls back to the nearest one.
  useEffect(() => {
    const canvas = gl.domElement;
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      helpers.pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      helpers.raycaster.setFromCamera(helpers.pointer, camera);
      const [hit] = helpers.raycaster.intersectObjects(scene.children, true);
      const id = getFurnitureId(hit?.object ?? null);
      room.send(OfficeMessage.INTERACT, (id === undefined ? {} : { id }) satisfies InteractMessage);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    return () => canvas.removeEventListener('pointerdown', onPointerDown);
  }, [camera, gl, helpers, room, scene]);
}
