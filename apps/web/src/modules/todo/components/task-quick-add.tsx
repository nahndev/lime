'use client';

import { type FormEvent, useState } from 'react';
import { Typography } from '@/shared/components/typography';
import { formatDeadline } from '../lib/format-deadline';
import { type ParsedTaskTitle, parseTaskTitle } from '../lib/parse-task-title';

type TaskQuickAddProps = {
  onCreate: (task: ParsedTaskTitle) => Promise<void>;
};

export function TaskQuickAdd({ onCreate }: TaskQuickAddProps) {
  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const parsed = parseTaskTitle(value);
  const canSubmit = parsed.title.length > 0 && !isSubmitting;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    await onCreate(parseTaskTitle(value));
    setValue('');
    setIsSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="e.g. Send report tomorrow 9:30, Team meeting 22/12 14:00"
          aria-label="Task"
          autoFocus
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-md bg-neutral-900 px-4 py-2 text-white transition-colors hover:bg-neutral-700 disabled:opacity-40"
        >
          <Typography as="span" className="font-medium">
            Add task
          </Typography>
        </button>
      </div>
      {parsed.deadline && (
        <Typography variant="muted">
          Deadline: {formatDeadline(parsed.deadline)} · Title: {parsed.title}
        </Typography>
      )}
    </form>
  );
}
