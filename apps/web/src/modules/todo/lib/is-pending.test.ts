import { describe, expect, it } from 'vitest';
import type { Task } from '../todo.types';
import { isPending } from './is-pending';

const now = new Date(2026, 11, 3, 8, 15);
const task = (startAt: Date | null, completedAt: string | null = null): Task => ({
  id: 'task',
  title: 'task',
  startAt: startAt?.toISOString() ?? null,
  completedAt,
  createdAt: now.toISOString(),
});

describe('isPending', () => {
  it('is true when started and not completed', () => {
    expect(isPending(task(new Date(2026, 11, 3, 8, 0)), now)).toBe(true);
  });

  it('is false when completed, not started yet or without start', () => {
    expect(isPending(task(new Date(2026, 11, 3, 8, 0), now.toISOString()), now)).toBe(false);
    expect(isPending(task(new Date(2026, 11, 3, 9, 0)), now)).toBe(false);
    expect(isPending(task(null), now)).toBe(false);
  });
});
