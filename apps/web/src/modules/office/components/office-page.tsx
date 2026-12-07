import { PageHeader } from '@/shared/components/page-header';
import { OfficeCanvas } from './office-canvas';

export function OfficePage() {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col gap-4">
      <PageHeader title="Office" description="Move with W A S D or the arrow keys, jump with Space, aim with the mouse. Click light furniture in your zone to carry it, click again to throw it. Everyone in the office sees the same room." />
      <OfficeCanvas />
    </div>
  );
}
