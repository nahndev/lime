'use client';

import { type FormEvent, useCallback, useRef, useState } from 'react';
import { Typography } from '@/shared/components/typography';
import { formatDeadline } from '../lib/format-deadline';
import { type ParsedTaskTitle, parseTaskTitle } from '../lib/parse-task-title';
import { TaskTitleEditor } from './task-title-editor/task-title-editor';

type TaskQuickAddProps = {
  onCreate: (task: ParsedTaskTitle) => Promise<void>;
};

export function TaskQuickAdd({ onCreate }: TaskQuickAddProps) {
  const [value, setValue] = useState('');
  const [editorKey, setEditorKey] = useState(0);
  const isSubmittingRef = useRef(false);
  const parsed = parseTaskTitle(value);
  const canSubmit = parsed.title.length > 0;

  const submit = useCallback(async () => {
    const task = parseTaskTitle(value);
    if (!task.title || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    try {
      await onCreate(task);
      setValue('');
      setEditorKey((key) => key + 1);
    } catch {
      // Keep the title for a retry; the page shows the error.
    } finally {
      isSubmittingRef.current = false;
    }
  }, [value, onCreate]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <TaskTitleEditor
          key={editorKey}
          placeholder="e.g. Send report tomorrow 9:30, Team meeting 22/12 14:00"
          onChange={setValue}
          onSubmit={() => void submit()}
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-40"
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
