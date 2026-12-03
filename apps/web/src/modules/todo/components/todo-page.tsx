import { PageHeader } from '@/shared/components/page-header';
import { Typography } from '@/shared/components/typography';

export function TodoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Todo" description="Manage your daily tasks." />
      <Typography variant="muted">Coming soon.</Typography>
    </div>
  );
}
