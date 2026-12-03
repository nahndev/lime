'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/lib/cn';
import { Typography } from './typography';

type SidebarLinkProps = {
  href: string;
  label: string;
};

export function SidebarLink({ href, label }: SidebarLinkProps) {
  const pathname = usePathname();
  const isActive = href === '/' ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'block rounded-md px-3 py-2 transition-colors',
        isActive ? 'bg-neutral-200 font-medium text-neutral-900' : 'text-neutral-600 hover:bg-neutral-100',
      )}
    >
      <Typography as="span">{label}</Typography>
    </Link>
  );
}
