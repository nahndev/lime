'use client';

import { PageHeader } from '@/shared/components/page-header';
import { useNow } from '../hooks/use-now';
import { useTaskHighlights } from '../hooks/use-task-highlights';
import { useTasks } from '../hooks/use-tasks';
import { addDays, startOfDay } from '../lib/date-range';
import { TaskBoard } from './task-board';
import { TaskQuickAdd } from './task-quick-add';

export function TodoPage() {
  const today = startOfDay(useNow());
  const { tasks, isLoading, hasError, createTask, setCompleted, removeTask } = useTasks({
    from: today.toISOString(),
    to: addDays(today, 1).toISOString(),
  });
  const highlights = useTaskHighlights(tasks);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Daily" description="Type a task with its time, e.g. “Send report tomorrow 9:30”." />
      <TaskQuickAdd onCreate={createTask} />
      <TaskBoard
        tasks={tasks}
        isLoading={isLoading}
        hasError={hasError}
        emptyText="No tasks yet."
        highlights={highlights}
        onToggle={setCompleted}
        onRemove={removeTask}
      />
    </div>
  );
}
