'use client';

import { useState } from 'react';
import { PageHeader } from '@/shared/components/page-header';
import { useTasks } from '../hooks/use-tasks';
import { addDays, startOfDay } from '../lib/date-range';
import { findTaskHighlights } from '../lib/find-task-highlights';
import { TaskBoard } from './task-board';
import { TaskQuickAdd } from './task-quick-add';

export function TodoPage() {
  const [today] = useState(() => startOfDay(new Date()));
  const { tasks, isLoading, hasError, createTask, setCompleted, removeTask } = useTasks({
    from: today.toISOString(),
    to: addDays(today, 1).toISOString(),
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Daily" description="Type a task with its time, e.g. “Send report tomorrow 9:30”." />
      <TaskQuickAdd onCreate={createTask} />
      <TaskBoard
        tasks={tasks}
        isLoading={isLoading}
        hasError={hasError}
        emptyText="No tasks yet."
        highlights={findTaskHighlights(tasks)}
        onToggle={setCompleted}
        onRemove={removeTask}
      />
    </div>
  );
}
