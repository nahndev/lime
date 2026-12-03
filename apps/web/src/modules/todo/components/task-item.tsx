'use client';

import { LoaderCircle } from 'lucide-react';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Typography } from '@/shared/components/typography';
import { cn } from '@/shared/lib/cn';
import { formatDeadline, isOverdue } from '../lib/format-deadline';
import type { Task } from '../todo.types';

type TaskItemProps = {
  task: Task;
  isNext: boolean;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskItem({ task, isNext, onToggle, onRemove }: TaskItemProps) {
  const isCompleted = Boolean(task.completedAt);
  const deadline = task.deadline ? new Date(task.deadline) : null;
  const isLate = deadline && !isCompleted && isOverdue(deadline);

  return (
    <li
      className={cn(
        'group grid grid-cols-[1.25rem_9rem_1fr_auto] items-center gap-3 border-b border-neutral-100 px-2 py-2.5',
        isNext && 'rounded-md border-transparent bg-primary-soft',
      )}
    >
      {isNext ? (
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
          isLate ? 'text-red-600' : isNext ? 'font-medium text-primary-soft-foreground' : 'text-neutral-500',
          isCompleted && 'line-through',
        )}
      >
        {deadline ? formatDeadline(deadline) : '—'}
      </Typography>
      <Typography
        as="span"
        className={cn('truncate', isNext && 'font-medium', isCompleted && 'text-neutral-400 line-through')}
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
