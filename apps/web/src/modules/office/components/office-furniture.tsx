'use client';

import { Html, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { MousePointerClickIcon } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Box3, Mesh, Quaternion, Vector3, type Group } from 'three';
import {
  FOLLOW_SPEED,
  FURNITURE_ICON_GAP,
  FurnitureModelUrl,
  MAX_FRAME_DELTA,
  TELEPORT_DISTANCE,
} from '../office.constants';
import type { FurnitureUserData, OfficeFurnitureState, OfficeRoom } from '../office.types';

type OfficeFurnitureProps = {
  id: number;
  // Live state object, updated by the room.
  furniture: OfficeFurnitureState;
  room: OfficeRoom;
};

// A piece of furniture as simulated by the server, eased toward its synced pose. A click icon shows above
// it while the local player can pick it up.
export function OfficeFurniture({ id, furniture, room }: OfficeFurnitureProps) {
  const { scene } = useGLTF(FurnitureModelUrl[furniture.model]);
  const groupRef = useRef<Group>(null);
  const iconAnchorRef = useRef<Group>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const isPlacedRef = useRef(false);
  const [helpers] = useState(() => ({ target: new Vector3(), targetRotation: new Quaternion() }));

  const { object, iconHeight } = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
    });
    return { object: cloned, iconHeight: new Box3().setFromObject(cloned).max.y + FURNITURE_ICON_GAP };
  }, [scene]);

  useFrame((_, frameDelta) => {
    const group = groupRef.current;
    if (!group) return;

    const { target, targetRotation } = helpers;
    target.set(furniture.x, furniture.y, furniture.z);
    targetRotation.set(furniture.qx, furniture.qy, furniture.qz, furniture.qw);
    if (!isPlacedRef.current || group.position.distanceTo(target) > TELEPORT_DISTANCE) {
      group.position.copy(target);
      group.quaternion.copy(targetRotation);
      isPlacedRef.current = true;
    } else {
      const t = Math.min(1, Math.min(frameDelta, MAX_FRAME_DELTA) * FOLLOW_SPEED);
      group.position.lerp(target, t);
      group.quaternion.slerp(targetRotation, t);
    }

    // Kept upright above the furniture (outside its group) so the icon does not tumble with it.
    const anchor = iconAnchorRef.current;
    const icon = iconRef.current;
    if (!anchor || !icon) return;
    const isHoldable = room.state.players.get(room.sessionId)?.holdableIds.includes(id) ?? false;
    icon.hidden = !isHoldable;
    if (isHoldable) anchor.position.set(group.position.x, group.position.y + iconHeight, group.position.z);
  });

  return (
    <>
      <group ref={groupRef} userData={{ furnitureId: id } satisfies FurnitureUserData}>
        <primitive object={object} />
      </group>
      <group ref={iconAnchorRef}>
        <Html center wrapperClass="pointer-events-none">
          <div ref={iconRef} hidden className="rounded-full bg-white p-1.5 text-amber-500 shadow-md">
            <MousePointerClickIcon className="size-4" />
          </div>
        </Html>
      </group>
    </>
  );
}

Object.values(FurnitureModelUrl).forEach((url) => useGLTF.preload(url));
