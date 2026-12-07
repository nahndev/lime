"use client";

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { LoopOnce, Mesh, type Group } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import {
  CHARACTER_ANIMATION_FADE,
  CHARACTER_JUMP_TAKEOFF_TIME,
  CHARACTER_MODEL_SCALE,
  CHARACTER_MODEL_URL,
  CHARACTER_WALK_TIME_SCALE,
  CharacterAnimation,
} from "../office.constants";

type ChibiCharacterProps = {
  isMovingRef: RefObject<boolean>;
  isJumpingRef: RefObject<boolean>;
};

const getAnimation = (isJumping: boolean, isMoving: boolean) => {
  if (isJumping) return CharacterAnimation.JUMP;
  return isMoving ? CharacterAnimation.WALK : CharacterAnimation.IDLE;
};

// Origin at the feet, facing +Z.
export function ChibiCharacter({
  isMovingRef,
  isJumpingRef,
}: ChibiCharacterProps) {
  const { scene, animations } = useGLTF(CHARACTER_MODEL_URL);
  const groupRef = useRef<Group>(null);
  const currentAnimationRef = useRef<CharacterAnimation | null>(null);

  // SkeletonUtils.clone keeps each instance bound to its own skeleton.
  const model = useMemo(() => {
    const cloned = clone(scene);
    cloned.traverse((object) => {
      if (object instanceof Mesh) object.castShadow = true;
    });
    return cloned;
  }, [scene]);

  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    const jumpAction = actions[CharacterAnimation.JUMP];
    if (jumpAction) {
      jumpAction.setLoop(LoopOnce, 1);
      jumpAction.clampWhenFinished = true;
    }
    currentAnimationRef.current = null;
    return () => {
      Object.values(actions).forEach((action) => action?.stop());
    };
  }, [actions]);

  useFrame(() => {
    const next = getAnimation(isJumpingRef.current, isMovingRef.current);
    const current = currentAnimationRef.current;
    if (next === current) return;

    const nextAction = actions[next];
    if (!nextAction) return;
    nextAction.timeScale =
      next === CharacterAnimation.WALK ? CHARACTER_WALK_TIME_SCALE : 1;
    nextAction.reset();
    if (next === CharacterAnimation.JUMP) {
      nextAction.time = CHARACTER_JUMP_TAKEOFF_TIME;
    }
    nextAction.fadeIn(CHARACTER_ANIMATION_FADE).play();
    if (current) actions[current]?.fadeOut(CHARACTER_ANIMATION_FADE);
    currentAnimationRef.current = next;
  });

  return (
    <group ref={groupRef} scale={CHARACTER_MODEL_SCALE}>
      <primitive object={model} />
    </group>
  );
}

useGLTF.preload(CHARACTER_MODEL_URL);
