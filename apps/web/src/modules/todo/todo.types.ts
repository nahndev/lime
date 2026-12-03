export type Task = {
  id: string;
  title: string;
  startAt: string | null;
  completedAt: string | null;
  createdAt: string;
};

export type CreateTaskInput = {
  title: string;
  startAt?: string;
};

export type TaskListQuery = {
  from?: string;
  to?: string;
};
