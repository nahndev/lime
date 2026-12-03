import Link from 'next/link';
import { SidebarLink } from './sidebar-link';
import { Typography } from './typography';

const tools = [{ href: '/todo', label: 'Todo' }];

export function AppSidebar() {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-6 border-r border-neutral-200 bg-neutral-50 p-4">
      <Link href="/" className="px-3">
        <Typography variant="h2" as="span">
          Dua
        </Typography>
      </Link>
      <nav className="flex flex-col gap-1">
        <SidebarLink href="/" label="Overview" />
        <Typography variant="label" className="mt-4 mb-1 px-3">
          Tools
        </Typography>
        {tools.map((tool) => (
          <SidebarLink key={tool.href} href={tool.href} label={tool.label} />
        ))}
      </nav>
    </aside>
  );
}
