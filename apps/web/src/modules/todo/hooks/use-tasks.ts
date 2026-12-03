'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ParsedTaskTitle } from '../lib/parse-task-title';
import { taskService } from '../services/task.service';
import type { TaskListQuery } from '../todo.types';

const TASKS_KEY = 'tasks';

export function useTasks({ from, to }: TaskListQuery) {
  const queryClient = useQueryClient();
  const tasksQuery = useQuery({
    queryKey: [TASKS_KEY, { from, to }],
    queryFn: ({ signal }) => taskService.list({ from, to }, signal),
    placeholderData: keepPreviousData,
  });

  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });

  const createMutation = useMutation({
    mutationFn: ({ title, deadline }: ParsedTaskTitle) =>
      taskService.create({ title, deadline: deadline?.toISOString() }),
    onSettled: invalidateTasks,
  });
  const completeMutation = useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      taskService.setCompleted(id, isCompleted),
    onSettled: invalidateTasks,
  });
  const removeMutation = useMutation({
    mutationFn: (id: string) => taskService.remove(id),
    onSettled: invalidateTasks,
  });

  return {
    tasks: tasksQuery.data ?? [],
    isLoading: tasksQuery.isPending,
    hasError: [tasksQuery, createMutation, completeMutation, removeMutation].some((state) => state.isError),
    createTask: async (task: ParsedTaskTitle) => {
      await createMutation.mutateAsync(task);
    },
    setCompleted: (id: string, isCompleted: boolean) => completeMutation.mutate({ id, isCompleted }),
    removeTask: (id: string) => removeMutation.mutate(id),
  };
}
