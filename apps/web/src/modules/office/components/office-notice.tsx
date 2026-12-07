import type { ReactNode } from 'react';
import { Typography } from '@/shared/components/typography';

type OfficeNoticeProps = {
  message: string;
  children?: ReactNode;
};

// Centered message over the office area (loading, connection state).
export function OfficeNotice({ message, children }: OfficeNoticeProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
      <Typography variant="muted">{message}</Typography>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}
