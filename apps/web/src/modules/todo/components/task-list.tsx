import { Typography } from '@/shared/components/typography';
import type { TaskHighlights } from '../lib/find-task-highlights';
import type { Task } from '../todo.types';
import { TaskItem } from './task-item';

type TaskListProps = {
  title: string;
  tasks: Task[];
  highlights: TaskHighlights;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskList({ title, tasks, highlights, onToggle, onRemove }: TaskListProps) {
  if (tasks.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <Typography variant="label" className="px-2">
        {title} ({tasks.length})
      </Typography>
      <ul>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            isCurrent={highlights.currentIds.has(task.id)}
            isDelayed={highlights.delayedIds.has(task.id)}
            onToggle={onToggle}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </section>
  );
}
