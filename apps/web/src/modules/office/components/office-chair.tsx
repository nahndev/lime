'use client';

import { useGLTF } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import { useMemo } from 'react';
import { Mesh } from 'three';
import {
  CHAIR_ANGULAR_DAMPING,
  CHAIR_LINEAR_DAMPING,
  CHAIR_PART_MASS,
  CHAIR_MODEL_URL,
} from '../office.constants';

type OfficeChairProps = {
  position: readonly [number, number, number];
  yaw: number;
};

export function OfficeChair({ position, yaw }: OfficeChairProps) {
  const { scene } = useGLTF(CHAIR_MODEL_URL);

  const model = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
    });
    return cloned;
  }, [scene]);

  // One convex hull (and CHAIR_PART_MASS) per mesh: seat, backrest, base. CCD keeps a thrown chair out of thin walls.
  return (
    <RigidBody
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
  );
}

useGLTF.preload(CHAIR_MODEL_URL);
