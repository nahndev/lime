'use client';

import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense, useRef } from 'react';
import { CAMERA_OFFSET, CHARACTER_SPAWN, GRAVITY } from '../office.constants';
import { OfficeInterior } from './office-interior';
import { OfficeMap } from './office-map';
import { Player } from './player';

export default function OfficeScene() {
  // Handles of the furniture in the player's hold zone, refreshed every physics step.
  const holdableRef = useRef(new Set<number>());

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{
        fov: 50,
        position: [
          CHARACTER_SPAWN.x + CAMERA_OFFSET.x,
          CHARACTER_SPAWN.y + CAMERA_OFFSET.y,
          CHARACTER_SPAWN.z + CAMERA_OFFSET.z,
        ],
      }}
    >
      <color attach="background" args={['#eef2f6']} />
      <hemisphereLight args={['#ffffff', '#b9c2cc', 1.6]} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <Suspense fallback={null}>
        <Physics gravity={[0, GRAVITY, 0]} updatePriority={-1}>
          <OfficeMap />
          <OfficeInterior holdableRef={holdableRef} />
          <Player holdableRef={holdableRef} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
