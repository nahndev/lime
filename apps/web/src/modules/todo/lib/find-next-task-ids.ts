import type { Task } from '../todo.types';

export function findNextTaskIds(tasks: Task[], now = new Date()) {
  const upcoming = tasks.filter(
    (task) => !task.completedAt && task.deadline && new Date(task.deadline).getTime() >= now.getTime(),
  );
  const soonest = Math.min(...upcoming.map((task) => new Date(task.deadline as string).getTime()));
  return new Set(
    upcoming.filter((task) => new Date(task.deadline as string).getTime() === soonest).map((task) => task.id),
  );
}
