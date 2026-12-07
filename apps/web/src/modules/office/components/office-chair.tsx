'use client';

import { Html, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { MousePointerClickIcon } from 'lucide-react';
import { useMemo, useRef, type RefObject } from 'react';
import { Mesh, type Group } from 'three';
import {
  CHAIR_ANGULAR_DAMPING,
  CHAIR_CLICK_ICON_HEIGHT,
  CHAIR_LINEAR_DAMPING,
  CHAIR_PART_MASS,
  CHAIR_MODEL_URL,
} from '../office.constants';

type OfficeChairProps = {
  position: readonly [number, number, number];
  yaw: number;
  holdableRef: RefObject<Set<number>>;
};

export function OfficeChair({ position, yaw, holdableRef }: OfficeChairProps) {
  const { scene } = useGLTF(CHAIR_MODEL_URL);
  const bodyRef = useRef<RapierRigidBody>(null);
  const iconAnchorRef = useRef<Group>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const model = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
    });
    return cloned;
  }, [scene]);

  // Kept upright above the chair (outside the body) so the icon does not tumble with it.
  useFrame(() => {
    const body = bodyRef.current;
    const anchor = iconAnchorRef.current;
    const icon = iconRef.current;
    if (!body || !anchor || !icon) return;

    const isHoldable = holdableRef.current.has(body.handle);
    icon.hidden = !isHoldable;
    if (!isHoldable) return;
    const { x, y, z } = body.translation();
    anchor.position.set(x, y + CHAIR_CLICK_ICON_HEIGHT, z);
  });

  // One convex hull (and CHAIR_PART_MASS) per mesh: seat, backrest, base. CCD keeps a thrown chair out of thin walls.
  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="dynamic"
        colliders="hull"
        mass={CHAIR_PART_MASS}
        linearDamping={CHAIR_LINEAR_DAMPING}
        angularDamping={CHAIR_ANGULAR_DAMPING}
        ccd
        position={[...position]}
        rotation={[0, yaw, 0]}
      >
        <primitive object={model} />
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

useGLTF.preload(CHAIR_MODEL_URL);
