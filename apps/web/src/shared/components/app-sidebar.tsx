"use client";

import AppLogo from "@/shared/components/app-logo";
import type { LucideIcon } from "lucide-react";
import { Book, Building2Icon, SquareKanbanIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SidebarNav } from "./sidebar-nav";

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
    label: "Todo",
    children: [
      { label: "Daily", href: "/todo", icon: SquareKanbanIcon },
      { label: "List", href: "/todo/list", icon: Book },
    ],
  },
  {
    label: "Office",
    children: [{ label: "Office", href: "/office", icon: Building2Icon }],
  },
];

interface AppSidebarProps {
  items?: readonly SystemNavGroup[];
  homeHref?: string;
  children?: ReactNode;
}

export function AppSidebar({
  items = SYSTEM_NAV_ITEMS,
  homeHref = "/",
  children,
}: AppSidebarProps) {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-3 px-3 py-3 bg-slate-50">
      <Link
        href={homeHref}
        aria-label="Tomato"
        className="flex shrink-0 items-center justify-center gap-2"
      >
        <AppLogo />
      </Link>
      <div className="flex flex-col gap-4">
        <SidebarNav items={items} />
        {children}
      </div>
    </aside>
  );
}
