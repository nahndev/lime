'use client';

import { useEffect, useRef } from 'react';
import { JUMP_KEY, MoveKey } from '../office.constants';

const PREVENTED_KEY_CODES = new Set<string>([...Object.values(MoveKey).flat(), JUMP_KEY]);

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

// `pressedCode`: the key just pressed, not set on release, blur or key repeat.
type OnPressedKeysChange = (pressedKeys: ReadonlySet<string>, pressedCode?: string) => void;

// Keys held down, kept in a ref so reading it each frame does not re-render; `onChange` runs on each change
// (also on window blur, which releases every key).
export function usePressedKeys(onChange?: OnPressedKeysChange) {
  const pressedKeysRef = useRef(new Set<string>());
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const pressedKeys = pressedKeysRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      // Arrow keys and Space would otherwise scroll the page.
      if (PREVENTED_KEY_CODES.has(event.code)) event.preventDefault();
      if (event.repeat || pressedKeys.has(event.code)) return;
      pressedKeys.add(event.code);
      onChangeRef.current?.(pressedKeys, event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (!pressedKeys.delete(event.code)) return;
      onChangeRef.current?.(pressedKeys);
    };
    const onBlur = () => {
      pressedKeys.clear();
      onChangeRef.current?.(pressedKeys);
    };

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
