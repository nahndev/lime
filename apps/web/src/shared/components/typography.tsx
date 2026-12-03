import type { ElementType, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

const TypographyVariant = {
  h1: { tag: 'h1', className: 'text-2xl font-semibold tracking-tight' },
  h2: { tag: 'h2', className: 'text-lg font-semibold' },
  body: { tag: 'p', className: 'text-sm' },
  muted: { tag: 'p', className: 'text-sm text-neutral-500' },
  label: { tag: 'span', className: 'text-xs font-medium uppercase tracking-wide text-neutral-500' },
} as const satisfies Record<string, { tag: ElementType; className: string }>;

type TypographyVariant = keyof typeof TypographyVariant;

type TypographyProps = {
  variant?: TypographyVariant;
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

export function Typography({ variant = 'body', as, className, children }: TypographyProps) {
  const { tag, className: variantClassName } = TypographyVariant[variant];
  const Component = as ?? tag;

  return <Component className={cn(variantClassName, className)}>{children}</Component>;
}
