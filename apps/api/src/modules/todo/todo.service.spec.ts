import { describe, expect, it, vi } from 'vitest';
import type { Task } from '../../generated/prisma/client';
import { InvalidDateRangeException, TaskNotFoundException } from './todo.errors';
import type { TodoRepository } from './todo.repository';
import { TodoService } from './todo.service';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Write report',
    deadline: new Date('2026-12-03T09:00:00.000Z'),
    completedAt: null,
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-01T00:00:00.000Z'),
    ...overrides,
  };
}

function setup(task: Task | null) {
  const repository = {
    findById: vi.fn().mockResolvedValue(task),
    update: vi.fn().mockImplementation((_id, data) => Promise.resolve({ ...task, ...data })),
    delete: vi.fn(),
  };
  return { repository, service: new TodoService(repository as unknown as TodoRepository) };
}

describe('TodoService.update', () => {
  it('marks a regular task as completed', async () => {
    const { repository, service } = setup(makeTask());
    await service.update('task-1', { isCompleted: true });
    expect(repository.update).toHaveBeenCalledWith('task-1', { completedAt: expect.any(Date) });
  });

  it('throws when the task does not exist', async () => {
    const { service } = setup(null);
    await expect(service.update('missing', { isCompleted: true })).rejects.toBeInstanceOf(TaskNotFoundException);
  });
});

describe('TodoService.findAll', () => {
  function setupList() {
    const repository = { findAll: vi.fn().mockResolvedValue([]) };
    return { repository, service: new TodoService(repository as unknown as TodoRepository) };
  }

  it('passes the range to the repository', async () => {
    const { repository, service } = setupList();
    await service.findAll({ from: '2026-12-03T00:00:00.000Z', to: '2026-12-10T00:00:00.000Z' });
    expect(repository.findAll).toHaveBeenCalledWith({
      from: new Date('2026-12-03T00:00:00.000Z'),
      to: new Date('2026-12-10T00:00:00.000Z'),
    });
  });

  it('lists every task without a range', async () => {
    const { repository, service } = setupList();
    await service.findAll({});
    expect(repository.findAll).toHaveBeenCalledWith({ from: undefined, to: undefined });
  });

  it('throws when from is not before to', async () => {
    const { service } = setupList();
    await expect(
      service.findAll({ from: '2026-12-10T00:00:00.000Z', to: '2026-12-03T00:00:00.000Z' }),
    ).rejects.toBeInstanceOf(InvalidDateRangeException);
  });
});
