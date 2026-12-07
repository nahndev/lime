'use client';

import { OFFICE_HOLD_ZONE_RADIUS } from '@lime/constants';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { DoubleSide, type MeshBasicMaterial } from 'three';
import { HOLD_ZONE_OPACITY, HoldZoneColor } from '../office.constants';
import type { OfficePlayerState } from '../office.types';

const RING_WIDTH = 0.04;
// Lifted off the floor to avoid z-fighting.
const FLOOR_GAP = 0.01;

type HoldZoneProps = {
  player: OfficePlayerState;
};

// Floor disc of the hold zone, origin at the player's feet; turns ACTIVE while furniture can be picked up.
export function HoldZone({ player }: HoldZoneProps) {
  const fillRef = useRef<MeshBasicMaterial>(null);
  const ringRef = useRef<MeshBasicMaterial>(null);

  useFrame(() => {
    const color = player.holdableIds.length > 0 ? HoldZoneColor.ACTIVE : HoldZoneColor.IDLE;
    fillRef.current?.color.set(color);
    ringRef.current?.color.set(color);
  });

  return (
    <group position-y={FLOOR_GAP} rotation-x={-Math.PI / 2}>
      <mesh>
        <circleGeometry args={[OFFICE_HOLD_ZONE_RADIUS, 48]} />
        <meshBasicMaterial
          ref={fillRef}
          color={HoldZoneColor.IDLE}
          transparent
          opacity={HOLD_ZONE_OPACITY}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <mesh>
        <ringGeometry args={[OFFICE_HOLD_ZONE_RADIUS - RING_WIDTH, OFFICE_HOLD_ZONE_RADIUS, 48]} />
        <meshBasicMaterial ref={ringRef} color={HoldZoneColor.IDLE} depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}
