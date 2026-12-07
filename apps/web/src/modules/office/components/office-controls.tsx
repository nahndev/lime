'use client';

import type { RefObject } from 'react';
import { useOfficeInput } from '../hooks/use-office-input';
import type { OfficeRoom } from '../office.types';

type OfficeControlsProps = {
  room: OfficeRoom;
  aimYawRef: RefObject<number>;
};

// Inside the canvas: sends the keyboard and mouse input to the room.
export function OfficeControls({ room, aimYawRef }: OfficeControlsProps) {
  useOfficeInput({ room, aimYawRef });
  return null;
}
