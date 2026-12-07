'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { DoubleSide, type MeshBasicMaterial } from 'three';
import { HOLD_ZONE_OPACITY, HOLD_ZONE_RADIUS, HoldZoneColor } from '../office.constants';

const RING_WIDTH = 0.04;
// Lifted off the floor to avoid z-fighting.
const FLOOR_GAP = 0.01;

type HoldZoneProps = {
  holdableRef: RefObject<Set<number>>;
};

// Floor disc of the hold zone, origin at the player's feet; turns ACTIVE while furniture touches it.
export function HoldZone({ holdableRef }: HoldZoneProps) {
  const fillRef = useRef<MeshBasicMaterial>(null);
  const ringRef = useRef<MeshBasicMaterial>(null);

  useFrame(() => {
    const color = holdableRef.current.size > 0 ? HoldZoneColor.ACTIVE : HoldZoneColor.IDLE;
    fillRef.current?.color.set(color);
    ringRef.current?.color.set(color);
  });

  return (
    <group position-y={FLOOR_GAP} rotation-x={-Math.PI / 2}>
      <mesh>
        <circleGeometry args={[HOLD_ZONE_RADIUS, 48]} />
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
        <ringGeometry args={[HOLD_ZONE_RADIUS - RING_WIDTH, HOLD_ZONE_RADIUS, 48]} />
        <meshBasicMaterial ref={ringRef} color={HoldZoneColor.IDLE} depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}
