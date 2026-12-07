'use client';

import dynamic from 'next/dynamic';
import { Typography } from '@/shared/components/typography';

function OfficeLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <Typography variant="muted">Loading office…</Typography>
    </div>
  );
}

// Client only: three.js, Rapier (WASM) and the GLB load after the page shell.
const OfficeScene = dynamic(() => import('./office-scene'), {
  ssr: false,
  loading: OfficeLoading,
});

export function OfficeCanvas() {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-neutral-200">
      <OfficeScene />
    </div>
  );
}
