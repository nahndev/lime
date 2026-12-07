'use client';

import { Html } from '@react-three/drei';
import { Typography } from '@/shared/components/typography';
import { cn } from '@/shared/lib/cn';
import { NAME_TAG_HEIGHT } from '../office.constants';

type PlayerNameTagProps = {
  name: string;
  isSelf?: boolean;
};

// Placed inside a character, whose origin is the feet.
export function PlayerNameTag({ name, isSelf = false }: PlayerNameTagProps) {
  return (
    <Html position={[0, NAME_TAG_HEIGHT, 0]} center wrapperClass="pointer-events-none">
      <Typography
        as="span"
        className={cn(
          'block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap shadow-sm',
          isSelf ? 'bg-primary text-primary-foreground' : 'bg-white/90 text-neutral-700',
        )}
      >
        {name}
      </Typography>
    </Html>
  );
}
