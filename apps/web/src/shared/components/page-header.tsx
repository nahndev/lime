import { Typography } from './typography';

type PageHeaderProps = {
  title: string;
  description?: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-1 border-b border-neutral-200 pb-4">
      <Typography variant="h1">{title}</Typography>
      {description && <Typography variant="muted">{description}</Typography>}
    </header>
  );
}
