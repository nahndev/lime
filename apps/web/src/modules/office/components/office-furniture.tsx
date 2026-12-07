'use client';

import { Html, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { ConvexHullCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { MousePointerClickIcon } from 'lucide-react';
import { useMemo, useRef, type RefObject } from 'react';
import { Box3, Mesh, type Group } from 'three';
import { FURNITURE_COLLISION_GROUPS } from '../lib/collision-groups';
import { getHullPoints } from '../lib/get-hull-points';
import type { FurnitureUserData } from '../office.types';
import {
  FURNITURE_ANGULAR_DAMPING,
  FURNITURE_ICON_GAP,
  FURNITURE_LINEAR_DAMPING,
  FurnitureModel,
} from '../office.constants';

type OfficeFurnitureProps = {
  // Index in the layout; the same on every client.
  id: number;
  model: FurnitureModel;
  position: [number, number, number];
  yaw: number;
  holdableRef: RefObject<Set<number>>;
};

export function OfficeFurniture({ id, model, position, yaw, holdableRef }: OfficeFurnitureProps) {
  const { scene } = useGLTF(model.url);
  const bodyRef = useRef<RapierRigidBody>(null);
  const iconAnchorRef = useRef<Group>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const { object, hulls, iconHeight, halfDepth } = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
    });
    const bounds = new Box3().setFromObject(cloned);
    return {
      object: cloned,
      hulls: getHullPoints(cloned),
      iconHeight: bounds.max.y + FURNITURE_ICON_GAP,
      halfDepth: Math.max(-bounds.min.z, bounds.max.z),
    };
  }, [scene]);

  // Kept upright above the furniture (outside the body) so the icon does not tumble with it.
  useFrame(() => {
    const body = bodyRef.current;
    const anchor = iconAnchorRef.current;
    const icon = iconRef.current;
    if (!body || !anchor || !icon) return;

    const isHoldable = holdableRef.current.has(body.handle);
    icon.hidden = !isHoldable;
    if (!isHoldable) return;
    const { x, y, z } = body.translation();
    anchor.position.set(x, y + iconHeight, z);
  });

  // One convex hull per mesh (chair: seat, backrest, base; table: top, each leg), sharing the model's
  // mass. Explicit colliders: `<RigidBody mass>` is not applied to `colliders="hull"`.
  // CCD keeps thrown furniture out of thin walls.
  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="dynamic"
        colliders={false}
        linearDamping={FURNITURE_LINEAR_DAMPING}
        angularDamping={FURNITURE_ANGULAR_DAMPING}
        ccd
        userData={{ id, halfDepth } satisfies FurnitureUserData}
        position={position}
        rotation={[0, yaw, 0]}
      >
        <primitive object={object} />
        {hulls.map((points, index) => (
          <ConvexHullCollider
            key={index}
            args={[points]}
            mass={model.mass / hulls.length}
            collisionGroups={FURNITURE_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>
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

Object.values(FurnitureModel).forEach(({ url }) => useGLTF.preload(url));
