'use client';

import dynamic from 'next/dynamic';
import { OfficeNotice } from './office-notice';

// Client only: the profile lives in localStorage; three.js, Rapier (WASM) and the GLB load after the page shell.
const OfficeSession = dynamic(() => import('./office-session'), {
  ssr: false,
  loading: () => <OfficeNotice message="Loading office…" />,
});

export function OfficeCanvas() {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-neutral-200">
      <OfficeSession />
    </div>
  );
}
