'use client';

import { findTaskHighlights } from '../lib/find-task-highlights';
import type { Task } from '../todo.types';
import { useNow } from './use-now';

export function useTaskHighlights(tasks: Task[]) {
  const startTimes = tasks
    .filter((task) => !task.completedAt && task.startAt)
    .map((task) => new Date(task.startAt as string));
  return findTaskHighlights(tasks, useNow(startTimes));
}
