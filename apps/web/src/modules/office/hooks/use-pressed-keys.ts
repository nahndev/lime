'use client';

import { useEffect, useRef } from 'react';
import { JUMP_KEY, MoveKey } from '../office.constants';

const PREVENTED_KEY_CODES = new Set<string>([...Object.values(MoveKey).flat(), JUMP_KEY]);

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

// Keys held down, kept in a ref so reading it each frame does not re-render.
export function usePressedKeys() {
  const pressedKeysRef = useRef(new Set<string>());

  useEffect(() => {
    const pressedKeys = pressedKeysRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      // Arrow keys and Space would otherwise scroll the page.
      if (PREVENTED_KEY_CODES.has(event.code)) event.preventDefault();
      pressedKeys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressedKeys.delete(event.code);
    const onBlur = () => pressedKeys.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return pressedKeysRef;
}
