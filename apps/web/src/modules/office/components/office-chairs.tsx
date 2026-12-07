'use client';

import { CHAIR_SPAWNS } from '../office.constants';
import { OfficeChair } from './office-chair';

export function OfficeChairs() {
  return CHAIR_SPAWNS.map(({ position, yaw }, index) => (
    <OfficeChair key={index} position={position} yaw={yaw} />
  ));
}
