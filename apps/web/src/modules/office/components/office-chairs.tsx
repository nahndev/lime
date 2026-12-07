'use client';

import type { RefObject } from 'react';
import { CHAIR_SPAWNS } from '../office.constants';
import { OfficeChair } from './office-chair';

type OfficeChairsProps = {
  holdableRef: RefObject<Set<number>>;
};

export function OfficeChairs({ holdableRef }: OfficeChairsProps) {
  return CHAIR_SPAWNS.map(({ position, yaw }, index) => (
    <OfficeChair key={index} position={position} yaw={yaw} holdableRef={holdableRef} />
  ));
}
