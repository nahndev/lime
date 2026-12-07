'use client';

import { getStateCallbacks } from '@colyseus/sdk';
import { useEffect, useState } from 'react';
import type { OfficePlayerState, OfficeRoom } from '../office.types';

export type RemotePlayerEntry = { sessionId: string; player: OfficePlayerState };

// Every player in the room but the local one. Entries are live state objects: read them each frame.
export function useRemotePlayers(room: OfficeRoom) {
  const [players, setPlayers] = useState<RemotePlayerEntry[]>([]);

  useEffect(() => {
    const $ = getStateCallbacks(room);
    const removeOnAdd = $(room.state).players.onAdd((player, sessionId) => {
      if (sessionId === room.sessionId) return;
      setPlayers((current) => [
        ...current.filter((entry) => entry.sessionId !== sessionId),
        { sessionId, player },
      ]);
    });
    const removeOnRemove = $(room.state).players.onRemove((_player, sessionId) => {
      setPlayers((current) => current.filter((entry) => entry.sessionId !== sessionId));
    });

    return () => {
      removeOnAdd();
      removeOnRemove();
      setPlayers([]);
    };
  }, [room]);

  return players;
}
