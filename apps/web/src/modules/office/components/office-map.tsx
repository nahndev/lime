'use client';

import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { useMemo } from 'react';
import { Mesh, type Material } from 'three';
import { MAP_COLLISION_GROUPS } from '../lib/collision-groups';
import { getMapColliders } from '../lib/get-map-colliders';
import { FLOOR_MODEL_URL } from '../office.constants';

export function OfficeMap() {
  const { scene } = useGLTF(FLOOR_MODEL_URL);

  const colliders = useMemo(() => {
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = !(object.material as Material).transparent;
      object.receiveShadow = true;
    });
    return getMapColliders(scene);
  }, [scene]);

  return (
    <>
      <primitive object={scene} />
      <RigidBody type="fixed" colliders={false}>
        {colliders.map(({ halfExtents, position, rotation }, index) => (
          <CuboidCollider
            key={index}
            args={halfExtents}
            position={position}
            rotation={rotation}
            collisionGroups={MAP_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>
    </>
  );
}

useGLTF.preload(FLOOR_MODEL_URL);
