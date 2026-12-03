'use client';

import { useMemo, useState } from 'react';
import { useTimeout } from 'usehooks-ts';
import { findNextTick } from '../lib/find-next-tick';

// Current time, refreshed when one of `times` passes and at midnight.
export function useNow(times: Date[] = []) {
  const [now, setNow] = useState(() => new Date());
  const nextTick = findNextTick(times, now).getTime();
  // +1 ms so the refreshed `now` is strictly after the tick.
  const delay = useMemo(() => Math.max(0, nextTick - Date.now()) + 1, [nextTick]);

  useTimeout(() => setNow(new Date()), delay);
  return now;
}
