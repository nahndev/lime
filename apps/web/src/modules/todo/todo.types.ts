export type Task = {
  id: string;
  title: string;
  deadline: string | null;
  completedAt: string | null;
  createdAt: string;
};

export type CreateTaskInput = {
  title: string;
  deadline?: string;
};

export type TaskListQuery = {
  from?: string;
  to?: string;
};
