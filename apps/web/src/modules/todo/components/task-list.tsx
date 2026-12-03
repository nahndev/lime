import { Typography } from '@/shared/components/typography';
import type { Task } from '../todo.types';
import { TaskItem } from './task-item';

type TaskListProps = {
  title: string;
  tasks: Task[];
  nextTaskIds: Set<string>;
  onToggle: (id: string, isCompleted: boolean) => void;
  onRemove: (id: string) => void;
};

export function TaskList({ title, tasks, nextTaskIds, onToggle, onRemove }: TaskListProps) {
  if (tasks.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <Typography variant="label" className="px-2">
        {title} ({tasks.length})
      </Typography>
      <ul>
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} isNext={nextTaskIds.has(task.id)} onToggle={onToggle} onRemove={onRemove} />
        ))}
      </ul>
    </section>
  );
}
