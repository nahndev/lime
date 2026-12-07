'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import { useRoomEntries } from '../hooks/use-room-entries';
import { CAMERA_OFFSET } from '../office.constants';
import type { OfficeRoom } from '../office.types';
import { OfficeCharacter } from './office-character';
import { OfficeControls } from './office-controls';
import { OfficeFurniture } from './office-furniture';
import { OfficeMap } from './office-map';
import { OfficePresence } from './office-presence';

type OfficeSceneProps = {
  room: OfficeRoom;
  name: string;
  onChangeName: () => void;
};

// Draws the room's state; the server simulates players and furniture.
export default function OfficeScene({ room, name, onChangeName }: OfficeSceneProps) {
  const aimYawRef = useRef(0);
  const players = useRoomEntries(room, 'players');
  const furniture = useRoomEntries(room, 'furniture');

  return (
    <>
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: 50, position: [CAMERA_OFFSET.x, CAMERA_OFFSET.y, CAMERA_OFFSET.z] }}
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
          <OfficeMap />
          {furniture.map(({ key, value }) => (
            <OfficeFurniture key={key} id={Number(key)} furniture={value} room={room} />
          ))}
          {players.map(({ key, value }) => (
            <OfficeCharacter
              key={key}
              player={value}
              aimYawRef={key === room.sessionId ? aimYawRef : undefined}
            />
          ))}
          <OfficeControls room={room} aimYawRef={aimYawRef} />
        </Suspense>
      </Canvas>
      <OfficePresence name={name} onlineCount={players.length} onChangeName={onChangeName} />
    </>
  );
}
