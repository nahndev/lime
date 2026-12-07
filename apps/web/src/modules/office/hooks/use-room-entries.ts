'use client';

import { getStateCallbacks } from '@colyseus/sdk';
import { useEffect, useState } from 'react';
import type { OfficeRoom, OfficeRoomState } from '../office.types';

type StateMapKey = keyof OfficeRoomState;
type StateMapValue<K extends StateMapKey> = OfficeRoomState[K] extends Map<string, infer V> ? V : never;

export type RoomEntry<T> = { key: string; value: T };

// Entries of a state map (`players`, `furniture`) as React state. Values are live state objects updated
// by the room: read them each frame instead of re-rendering.
export function useRoomEntries<K extends StateMapKey>(room: OfficeRoom, mapKey: K) {
  const [entries, setEntries] = useState<RoomEntry<StateMapValue<K>>[]>([]);

  useEffect(() => {
    const collection = getStateCallbacks(room)(room.state)[mapKey];
    const removeOnAdd = collection.onAdd((value, key) => {
      setEntries((current) => [
        ...current.filter((entry) => entry.key !== key),
        { key, value: value as StateMapValue<K> },
      ]);
    });
    const removeOnRemove = collection.onRemove((_value, key) => {
      setEntries((current) => current.filter((entry) => entry.key !== key));
    });

    return () => {
      removeOnAdd();
      removeOnRemove();
      setEntries([]);
    };
  }, [room, mapKey]);

  return entries;
}
