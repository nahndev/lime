import Link from 'next/link';
import { SidebarLink } from './sidebar-link';
import { Typography } from './typography';

const todoLinks = [
  { href: '/todo', label: 'Daily' },
  { href: '/history', label: 'History' },
];

export function AppSidebar() {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-6 border-r border-neutral-200 bg-neutral-50 p-4">
      <Link href="/" className="px-3">
        <Typography variant="h2" as="span">
          Lime
        </Typography>
      </Link>
      <nav className="flex flex-col gap-1">
        <Typography variant="label" className="mb-1 px-3 normal-case">
          Todo
        </Typography>
        {todoLinks.map((link) => (
          <SidebarLink key={link.href} href={link.href} label={link.label} />
        ))}
      </nav>
    </aside>
  );
}
