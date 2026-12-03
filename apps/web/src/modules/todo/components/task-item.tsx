'use client';

import { Typography } from '@/shared/components/typography';
import { cn } from '@/shared/lib/cn';
import { formatDeadline, isOverdue } from '../lib/format-deadline';
import type { Task } from '../todo.types';

type TaskItemProps = {
  task: Task;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskItem({ task, onToggle, onRemove }: TaskItemProps) {
  const isCompleted = Boolean(task.completedAt);
  const deadline = task.deadline ? new Date(task.deadline) : null;
  const isLate = deadline && !isCompleted && isOverdue(deadline);

  return (
    <li className="group grid grid-cols-[1.25rem_9rem_1fr_auto] items-center gap-3 border-b border-neutral-100 px-2 py-2.5">
      <input
        type="checkbox"
        checked={isCompleted}
        onChange={(event) => onToggle(task.id, event.target.checked)}
        aria-label={`Complete ${task.title}`}
        className="size-4 accent-neutral-900"
      />
      <Typography
        as="span"
        className={cn('tabular-nums', isLate ? 'text-red-600' : 'text-neutral-500', isCompleted && 'line-through')}
      >
        {deadline ? formatDeadline(deadline) : '—'}
      </Typography>
      <Typography as="span" className={cn('truncate', isCompleted && 'text-neutral-400 line-through')}>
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
