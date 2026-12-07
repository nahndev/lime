'use client';

import type { RefObject } from 'react';
import { getFurnitureLayout } from '../lib/get-furniture-layout';
import { OfficeFurniture } from './office-furniture';

const FURNITURE_LAYOUT = getFurnitureLayout();

type OfficeInteriorProps = {
  holdableRef: RefObject<Set<number>>;
};

// Rebuilt from the floor plan on every load.
export function OfficeInterior({ holdableRef }: OfficeInteriorProps) {
  return FURNITURE_LAYOUT.map(({ model, position, yaw }, index) => (
    <OfficeFurniture
      key={index}
      model={model}
      position={position}
      yaw={yaw}
      holdableRef={holdableRef}
    />
  ));
}
