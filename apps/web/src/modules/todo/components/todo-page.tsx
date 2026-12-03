'use client';

import { PageHeader } from '@/shared/components/page-header';
import { Typography } from '@/shared/components/typography';
import { useTasks } from '../hooks/use-tasks';
import { findNextTaskIds } from '../lib/find-next-task-ids';
import { TaskList } from './task-list';
import { TaskQuickAdd } from './task-quick-add';

export function TodoPage() {
  const { tasks, isLoading, hasError, createTask, setCompleted, removeTask } = useTasks();
  const activeTasks = tasks.filter((task) => !task.completedAt);
  const completedTasks = tasks.filter((task) => task.completedAt);
  const nextTaskIds = findNextTaskIds(activeTasks);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Todo" description="Type a task with its time, e.g. “Send report tomorrow 9:30”." />
      <TaskQuickAdd onCreate={createTask} />
      {hasError && <Typography className="text-red-600">Could not reach the server. Please try again.</Typography>}
      {isLoading ? (
        <Typography variant="muted">Loading…</Typography>
      ) : tasks.length === 0 ? (
        <Typography variant="muted">No tasks yet.</Typography>
      ) : (
        <>
          <TaskList title="To do" tasks={activeTasks} nextTaskIds={nextTaskIds} onToggle={setCompleted} onRemove={removeTask} />
          <TaskList title="Completed" tasks={completedTasks} nextTaskIds={nextTaskIds} onToggle={setCompleted} onRemove={removeTask} />
        </>
      )}
    </div>
  );
}
