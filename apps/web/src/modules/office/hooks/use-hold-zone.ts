'use client';

import { useAfterPhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useState, type RefObject } from 'react';
import { HOLD_ZONE_HALF_HEIGHT, HOLD_ZONE_RADIUS, MAX_HOLD_MASS } from '../office.constants';

const IDENTITY_ROTATION = { x: 0, y: 0, z: 0, w: 1 };

type UseHoldZoneOptions = {
  playerBodyRef: RefObject<RapierRigidBody | null>;
  // Feet height below the player body's origin.
  feetOffset: number;
  holdableRef: RefObject<Set<number>>;
};

// After each physics step, fills `holdableRef` with the handles of dynamic bodies touching the hold zone
// that are light enough (`MAX_HOLD_MASS`) to hold.
export function useHoldZone({ playerBodyRef, feetOffset, holdableRef }: UseHoldZoneOptions) {
  const { rapier, world } = useRapier();
  const [zoneShape] = useState(() => new rapier.Cylinder(HOLD_ZONE_HALF_HEIGHT, HOLD_ZONE_RADIUS));

  useAfterPhysicsStep(() => {
    const player = playerBodyRef.current;
    const holdable = holdableRef.current;
    holdable.clear();
    if (!player) return;

    const center = player.translation();
    world.intersectionsWithShape(
      { x: center.x, y: center.y - feetOffset + HOLD_ZONE_HALF_HEIGHT, z: center.z },
      IDENTITY_ROTATION,
      zoneShape,
      (collider) => {
        const body = collider.parent();
        if (body?.isDynamic() && body.mass() <= MAX_HOLD_MASS) holdable.add(body.handle);
        return true;
      },
      undefined,
      undefined,
      undefined,
      player,
    );
  });
}
