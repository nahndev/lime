import { Typography } from '@/shared/components/typography';
import type { TaskHighlights } from '../lib/find-task-highlights';
import type { Task } from '../todo.types';
import { TaskList } from './task-list';

type TaskBoardProps = {
  tasks: Task[];
  isLoading: boolean;
  hasError: boolean;
  emptyText: string;
  highlights: TaskHighlights;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskBoard({ tasks, isLoading, hasError, emptyText, highlights, onToggle, onRemove }: TaskBoardProps) {
  const activeTasks = tasks.filter((task) => !task.completedAt);
  const completedTasks = tasks.filter((task) => task.completedAt);

  return (
    <>
      {hasError && <Typography className="text-red-600">Could not reach the server. Please try again.</Typography>}
      {isLoading ? (
        <Typography variant="muted">Loading…</Typography>
      ) : tasks.length === 0 ? (
        <Typography variant="muted">{emptyText}</Typography>
      ) : (
        <>
          <TaskList title="To do" tasks={activeTasks} highlights={highlights} onToggle={onToggle} onRemove={onRemove} />
          <TaskList
            title="Completed"
            tasks={completedTasks}
            highlights={highlights}
            onToggle={onToggle}
            onRemove={onRemove}
          />
        </>
      )}
    </>
  );
}
