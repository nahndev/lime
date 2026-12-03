import type { Task } from '../todo.types';
import { isPending } from './is-pending';

export type TaskHighlights = {
  currentIds: Set<string>;
  delayedIds: Set<string>;
};

export const NO_HIGHLIGHTS: TaskHighlights = { currentIds: new Set(), delayedIds: new Set() };

// Current = open task(s) with the earliest start; delayed = started while an earlier one is still open.
export function findTaskHighlights(tasks: Task[], now = new Date()): TaskHighlights {
  const scheduled = tasks.filter((task) => !task.completedAt && task.startAt);
  const soonest = Math.min(...scheduled.map((task) => new Date(task.startAt as string).getTime()));
  const currentIds = new Set(
    scheduled.filter((task) => new Date(task.startAt as string).getTime() === soonest).map((task) => task.id),
  );
  const delayedIds = new Set(
    scheduled.filter((task) => !currentIds.has(task.id) && isPending(task, now)).map((task) => task.id),
  );
  return { currentIds, delayedIds };
}
