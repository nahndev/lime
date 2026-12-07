'use client';

import { Html, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { MousePointerClickIcon } from 'lucide-react';
import { useMemo, useRef, type RefObject } from 'react';
import { Box3, Mesh, type Group } from 'three';
import {
  FURNITURE_ANGULAR_DAMPING,
  FURNITURE_ICON_GAP,
  FURNITURE_LINEAR_DAMPING,
  FurnitureModel,
} from '../office.constants';

type OfficeFurnitureProps = {
  model: FurnitureModel;
  position: [number, number, number];
  yaw: number;
  holdableRef: RefObject<Set<number>>;
};

export function OfficeFurniture({ model, position, yaw, holdableRef }: OfficeFurnitureProps) {
  const { scene } = useGLTF(model.url);
  const bodyRef = useRef<RapierRigidBody>(null);
  const iconAnchorRef = useRef<Group>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const { object, meshCount, iconHeight } = useMemo(() => {
    const cloned = scene.clone();
    let count = 0;
    cloned.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      count += 1;
    });
    return {
      object: cloned,
      meshCount: count,
      iconHeight: new Box3().setFromObject(cloned).max.y + FURNITURE_ICON_GAP,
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
  // mass. CCD keeps thrown furniture out of thin walls.
  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="dynamic"
        colliders="hull"
        mass={model.mass / meshCount}
        linearDamping={FURNITURE_LINEAR_DAMPING}
        angularDamping={FURNITURE_ANGULAR_DAMPING}
        ccd
        position={position}
        rotation={[0, yaw, 0]}
      >
        <primitive object={object} />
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
