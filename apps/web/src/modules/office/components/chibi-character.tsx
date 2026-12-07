'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Group } from 'three';

const ChibiColor = {
  SKIN: '#ffd9bf',
  HAIR: '#4a3428',
  SHIRT: '#7cc46a',
  PANTS: '#3f5873',
  SHOES: '#2b2b2b',
  EYE: '#1f1f1f',
  CHEEK: '#ff9fa8',
} as const;

const WALK_CYCLE_SPEED = 10;
const LIMB_SWING = 0.7;
const BODY_BOB = 0.03;
const LIMB_LENGTH = 0.16;

type Tuple3 = [number, number, number];

type LimbProps = {
  limbRef: RefObject<Group | null>;
  color: string;
  endColor: string;
  position: Tuple3;
  tilt?: number;
};

function Limb({ limbRef, color, endColor, position, tilt = 0 }: LimbProps) {
  return (
    <group ref={limbRef} position={position} rotation={[0, 0, tilt]}>
      <mesh position={[0, -LIMB_LENGTH / 2 - 0.03, 0]} castShadow>
        <capsuleGeometry args={[0.06, LIMB_LENGTH, 4, 8]} />
        <meshToonMaterial color={color} />
      </mesh>
      <mesh position={[0, -LIMB_LENGTH - 0.06, 0.01]} castShadow>
        <sphereGeometry args={[0.075, 12, 8]} />
        <meshToonMaterial color={endColor} />
      </mesh>
    </group>
  );
}

type ChibiCharacterProps = {
  isMovingRef: RefObject<boolean>;
};

// Origin at the feet, about 1.15 m tall, facing +Z.
export function ChibiCharacter({ isMovingRef }: ChibiCharacterProps) {
  const bodyRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftLegRef = useRef<Group>(null);
  const rightLegRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const walkPhaseRef = useRef(0);

  useFrame((_, delta) => {
    const isMoving = isMovingRef.current;
    walkPhaseRef.current = isMoving ? walkPhaseRef.current + delta * WALK_CYCLE_SPEED : 0;
    const wave = Math.sin(walkPhaseRef.current);
    const swing = wave * LIMB_SWING;

    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing;
    if (bodyRef.current) bodyRef.current.position.y = Math.abs(wave) * BODY_BOB;
    if (headRef.current) headRef.current.rotation.z = wave * 0.05;
  });

  return (
    <group ref={bodyRef}>
      <Limb limbRef={leftLegRef} color={ChibiColor.PANTS} endColor={ChibiColor.SHOES} position={[-0.09, 0.3, 0]} />
      <Limb limbRef={rightLegRef} color={ChibiColor.PANTS} endColor={ChibiColor.SHOES} position={[0.09, 0.3, 0]} />
      <Limb limbRef={leftArmRef} color={ChibiColor.SHIRT} endColor={ChibiColor.SKIN} position={[-0.2, 0.52, 0]} tilt={-0.25} />
      <Limb limbRef={rightArmRef} color={ChibiColor.SHIRT} endColor={ChibiColor.SKIN} position={[0.2, 0.52, 0]} tilt={0.25} />

      <mesh position={[0, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.14, 4, 12]} />
        <meshToonMaterial color={ChibiColor.SHIRT} />
      </mesh>

      <group ref={headRef} position={[0, 0.84, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.3, 24, 16]} />
          <meshToonMaterial color={ChibiColor.SKIN} />
        </mesh>
        <mesh position={[0, 0.02, -0.02]} rotation={[-0.35, 0, 0]} castShadow>
          <sphereGeometry args={[0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshToonMaterial color={ChibiColor.HAIR} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.11, -0.02, 0.27]}>
              <sphereGeometry args={[0.045, 12, 8]} />
              <meshToonMaterial color={ChibiColor.EYE} />
            </mesh>
            <mesh position={[side * 0.18, -0.09, 0.23]} scale={[1, 0.5, 0.4]}>
              <sphereGeometry args={[0.04, 12, 8]} />
              <meshToonMaterial color={ChibiColor.CHEEK} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
