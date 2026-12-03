import { http } from '@/shared/lib/http';
import type { CreateTaskInput, Task } from '../todo.types';

export const taskService = {
  async list() {
    const { data } = await http.get<Task[]>('/tasks');
    return data;
  },

  async create(input: CreateTaskInput) {
    const { data } = await http.post<Task>('/tasks', input);
    return data;
  },

  async setCompleted(id: string, isCompleted: boolean) {
    const { data } = await http.patch<Task>(`/tasks/${id}`, { isCompleted });
    return data;
  },

  async remove(id: string) {
    await http.delete(`/tasks/${id}`);
  },
};
