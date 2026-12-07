'use client';

import { OfficeCloseCode } from '@lime/constants';
import { useCallback, useEffect, useState } from 'react';
import { OfficeConnectionStatus } from '../office.constants';
import type { OfficeProfile, OfficeRoom } from '../office.types';
import { joinOfficeRoom } from '../services/office-room.service';

// Joins the shared office room while a profile is given, and leaves it on unmount or profile change.
export function useOfficeRoom(profile: OfficeProfile | null) {
  const [room, setRoom] = useState<OfficeRoom | null>(null);
  const [status, setStatus] = useState<OfficeConnectionStatus>(OfficeConnectionStatus.CONNECTING);
  const [attempt, setAttempt] = useState(0);
  const userId = profile?.userId;
  const name = profile?.name;

  useEffect(() => {
    if (!userId || !name) return;
    let isActive = true;
    let joined: OfficeRoom | null = null;
    setStatus(OfficeConnectionStatus.CONNECTING);

    // Deferred so React's dev double mount does not join twice (the second join would replace the first).
    const timer = setTimeout(() => {
      joinOfficeRoom({ userId, name })
        .then((next) => {
          if (!isActive) return void next.leave();
          joined = next;
          next.onLeave((code) => {
            if (!isActive) return;
            setRoom(null);
            setStatus(
              code === OfficeCloseCode.REPLACED
                ? OfficeConnectionStatus.REPLACED
                : OfficeConnectionStatus.FAILED,
            );
          });
          setRoom(next);
          setStatus(OfficeConnectionStatus.CONNECTED);
        })
        .catch(() => {
          if (isActive) setStatus(OfficeConnectionStatus.FAILED);
        });
    });

    return () => {
      isActive = false;
      clearTimeout(timer);
      setRoom(null);
      void joined?.leave();
    };
  }, [userId, name, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { room, status, retry };
}
