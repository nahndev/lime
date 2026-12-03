'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ParsedTaskTitle } from '../lib/parse-task-title';
import { taskService } from '../services/task.service';
import type { Task, TaskListQuery } from '../todo.types';

export function useTasks({ from, to }: TaskListQuery) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setTasks(await taskService.list({ from, to }));
      setHasError(false);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const run = useCallback(
    async (action: () => Promise<unknown>) => {
      try {
        await action();
      } catch {
        setHasError(true);
      }
      await refresh();
    },
    [refresh],
  );

  const createTask = useCallback(
    ({ title, deadline }: ParsedTaskTitle) =>
      run(() => taskService.create({ title, deadline: deadline?.toISOString() })),
    [run],
  );

  const setCompleted = useCallback(
    (id: string, isCompleted: boolean) => run(() => taskService.setCompleted(id, isCompleted)),
    [run],
  );

  const removeTask = useCallback((id: string) => run(() => taskService.remove(id)), [run]);

  return { tasks, isLoading, hasError, createTask, setCompleted, removeTask };
}
