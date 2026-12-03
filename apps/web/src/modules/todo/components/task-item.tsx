'use client';

import { LoaderCircle } from 'lucide-react';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Typography } from '@/shared/components/typography';
import { cn } from '@/shared/lib/cn';
import { formatStartAt } from '../lib/format-start-at';
import type { Task } from '../todo.types';

type TaskItemProps = {
  task: Task;
  isCurrent: boolean;
  isDelayed: boolean;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskItem({ task, isCurrent, isDelayed, onToggle, onRemove }: TaskItemProps) {
  const isCompleted = Boolean(task.completedAt);
  const startAt = task.startAt ? new Date(task.startAt) : null;

  return (
    <li
      className={cn(
        'group grid grid-cols-[1.25rem_9rem_1fr_auto] items-center gap-3 border-b border-neutral-100 px-2 py-2.5',
        isCurrent && 'rounded-md border-transparent bg-primary-soft',
      )}
    >
      {isCurrent ? (
        <button
          type="button"
          onClick={() => onToggle(task.id, true)}
          aria-label={`Complete ${task.title}`}
          className="grid size-4 place-content-center rounded-full text-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <LoaderCircle className="size-4 motion-safe:animate-spin" />
        </button>
      ) : (
        <Checkbox
          checked={isCompleted}
          onCheckedChange={(checked) => onToggle(task.id, checked === true)}
          aria-label={`Complete ${task.title}`}
        />
      )}
      <Typography
        as="span"
        className={cn(
          'tabular-nums',
          isCurrent
            ? 'font-medium text-primary-soft-foreground'
            : isDelayed
              ? 'font-medium text-destructive'
              : 'text-neutral-500',
          isCompleted && 'line-through',
        )}
      >
        {startAt ? formatStartAt(startAt) : '—'}
      </Typography>
      <Typography
        as="span"
        className={cn(
          'truncate',
          (isCurrent || isDelayed) && 'font-medium',
          isDelayed && 'text-destructive',
          isCompleted && 'text-neutral-400 line-through',
        )}
      >
        {task.title}
      </Typography>
      <button
        type="button"
        onClick={() => onRemove(task.id)}
        aria-label={`Delete ${task.title}`}
        className="rounded px-2 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-600 focus:opacity-100"
      >
        ×
      </button>
    </li>
  );
}
