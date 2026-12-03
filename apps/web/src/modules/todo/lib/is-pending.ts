import type { Task } from '../todo.types';

export function isPending(task: Task, now = new Date()) {
  return !task.completedAt && task.startAt !== null && new Date(task.startAt).getTime() < now.getTime();
}
