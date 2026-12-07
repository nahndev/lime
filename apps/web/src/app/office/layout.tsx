import type { ReactNode } from 'react';
import { AppSidebar } from '@/shared/components/app-sidebar';

export default function OfficeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
