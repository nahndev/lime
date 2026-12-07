'use client';

import type { RefObject } from 'react';
import { useFurnitureSync } from '../hooks/use-furniture-sync';
import { getFurnitureLayout } from '../lib/get-furniture-layout';
import type { OfficeRoom } from '../office.types';
import { OfficeFurniture } from './office-furniture';

const FURNITURE_LAYOUT = getFurnitureLayout();

type OfficeInteriorProps = {
  room: OfficeRoom;
  holdableRef: RefObject<Set<number>>;
  remoteIdsRef: RefObject<Set<number>>;
};

// Built from the floor plan, then moved to the room's poses (see `useFurnitureSync`).
export function OfficeInterior({ room, holdableRef, remoteIdsRef }: OfficeInteriorProps) {
  useFurnitureSync({ room, remoteIdsRef });

  return FURNITURE_LAYOUT.map(({ model, position, yaw }, index) => (
    <OfficeFurniture
      key={index}
      id={index}
      model={model}
      position={position}
      yaw={yaw}
      holdableRef={holdableRef}
    />
  ));
}
