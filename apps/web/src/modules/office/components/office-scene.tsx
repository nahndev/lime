'use client';

import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense, useRef } from 'react';
import { useRemotePlayers } from '../hooks/use-remote-players';
import { CAMERA_OFFSET, CHARACTER_SPAWN, GRAVITY } from '../office.constants';
import type { OfficeRoom } from '../office.types';
import { OfficeInterior } from './office-interior';
import { OfficeMap } from './office-map';
import { OfficePresence } from './office-presence';
import { Player } from './player';
import { RemotePlayer } from './remote-player';

type OfficeSceneProps = {
  room: OfficeRoom;
  name: string;
  onChangeName: () => void;
};

export default function OfficeScene({ room, name, onChangeName }: OfficeSceneProps) {
  // Handles of the furniture in the player's hold zone, refreshed every physics step.
  const holdableRef = useRef(new Set<number>());
  // Ids of the furniture simulated by another client.
  const remoteIdsRef = useRef(new Set<number>());
  const remotePlayers = useRemotePlayers(room);

  return (
    <>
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
            <OfficeInterior room={room} holdableRef={holdableRef} remoteIdsRef={remoteIdsRef} />
            <Player room={room} name={name} holdableRef={holdableRef} remoteIdsRef={remoteIdsRef} />
            {remotePlayers.map(({ sessionId, player }) => (
              <RemotePlayer key={sessionId} player={player} />
            ))}
          </Physics>
        </Suspense>
      </Canvas>
      <OfficePresence name={name} onlineCount={remotePlayers.length + 1} onChangeName={onChangeName} />
    </>
  );
}
