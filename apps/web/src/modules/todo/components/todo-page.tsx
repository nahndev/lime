'use client';

import { useState } from 'react';
import { PageHeader } from '@/shared/components/page-header';
import { useTasks } from '../hooks/use-tasks';
import { startOfDay } from '../lib/date-range';
import { findNextTaskIds } from '../lib/find-next-task-ids';
import { TaskBoard } from './task-board';
import { TaskQuickAdd } from './task-quick-add';

export function TodoPage() {
  const [today] = useState(() => startOfDay(new Date()).toISOString());
  const { tasks, isLoading, hasError, createTask, setCompleted, removeTask } = useTasks({ from: today });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Todo" description="Type a task with its time, e.g. “Send report tomorrow 9:30”." />
      <TaskQuickAdd onCreate={createTask} />
      <TaskBoard
        tasks={tasks}
        isLoading={isLoading}
        hasError={hasError}
        emptyText="No tasks yet."
        nextTaskIds={findNextTaskIds(tasks)}
        onToggle={setCompleted}
        onRemove={removeTask}
      />
    </div>
  );
}
