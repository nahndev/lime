"use client";

import { cn } from "@/shared/lib/cn";
import type { LucideIcon } from "lucide-react";
import { Book, MapIcon, SettingsIcon, SquareKanbanIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Typography } from "./typography";

export interface SystemNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface SystemNavGroup {
  label: string;
  href?: string;
  children: readonly SystemNavLink[];
}

export type SystemNavItem = SystemNavLink | SystemNavGroup;

export const SYSTEM_NAV_ITEMS: readonly SystemNavGroup[] = [
  {
    label: "Forms",
    children: [
      { label: "Boards", href: "/system/boards", icon: SquareKanbanIcon },
      { label: "Templates", href: "/system/templates", icon: Book },
    ],
  },
  {
    label: "Management",
    children: [
      { label: "Maps", href: "/system/maps", icon: MapIcon },
      { label: "Settings", href: "/system/settings", icon: SettingsIcon },
    ],
  },
];

export function getSidebarItemClass() {
  return cn(
    "variant-ghost flex h-9 w-full items-center gap-3 rounded-md px-2",
    "not-aria-[current=page]:text-black",
  );
}

const GROUP_LABEL_CLASS =
  "truncate px-2 text-xs font-medium text-muted-foreground";

interface SidebarNavProps {
  items: readonly SystemNavGroup[];
  basePath?: string;
}

export function SidebarNav({ items, basePath = "" }: SidebarNavProps) {
  return (
    <nav className="flex flex-col gap-4">
      <SidebarNavItems items={items} basePath={basePath} />
    </nav>
  );
}

function SidebarNavItems({ items, basePath }: Required<SidebarNavProps>) {
  const pathname = usePathname();

  return items.map(({ label: groupLabel, href: groupPath, children }) => (
    <div key={groupLabel} className="flex flex-col gap-2">
      {groupPath ? (
        <Link
          href={`${basePath}${groupPath}`}
          aria-current={
            pathname === `${basePath}${groupPath}` ? "page" : undefined
          }
          className={cn(
            GROUP_LABEL_CLASS,
            "hover:text-foreground aria-[current=page]:text-foreground",
          )}
        >
          {groupLabel}
        </Link>
      ) : (
        <Typography className={GROUP_LABEL_CLASS}>{groupLabel}</Typography>
      )}
      {children.map(({ label, href: path, icon: Icon }) => {
        const href = `${basePath}${path}`;
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            aria-selected={isActive}
            className={getSidebarItemClass()}
          >
            <Icon className="size-5 shrink-0" strokeWidth={1.75} />
            <Typography className="truncate text-sm">{label}</Typography>
          </Link>
        );
      })}
    </div>
  ));
}
