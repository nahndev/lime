import Link from 'next/link';
import { PageHeader } from '@/shared/components/page-header';
import { Typography } from '@/shared/components/typography';

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Overview" description="Everyday tools for office work, in one place." />
      <Link
        href="/todo"
        className="flex max-w-sm flex-col gap-1 rounded-lg border border-neutral-200 p-4 transition-colors hover:bg-neutral-50"
      >
        <Typography variant="h2" as="span">
          Todo
        </Typography>
        <Typography variant="muted" as="span">
          Manage your daily tasks.
        </Typography>
      </Link>
    </div>
  );
}
