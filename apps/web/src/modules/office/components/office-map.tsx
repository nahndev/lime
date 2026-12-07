'use client';

import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Mesh, type Material } from 'three';
import { FLOOR_MODEL_URL } from '../office.constants';

// Visual only: the server collides with the same meshes (`scripts/export-office-physics.mts`).
export function OfficeMap() {
  const { scene } = useGLTF(FLOOR_MODEL_URL);

  useMemo(() => {
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = !(object.material as Material).transparent;
      object.receiveShadow = true;
    });
  }, [scene]);

  return <primitive object={scene} />;
}

useGLTF.preload(FLOOR_MODEL_URL);
