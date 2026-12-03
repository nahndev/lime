import { describe, expect, it } from 'vitest';
import type { Task } from '../todo.types';
import { findNextTaskIds } from './find-next-task-ids';

const now = new Date(2026, 11, 3, 8, 15);
const task = (id: string, deadline: Date | null, completedAt: string | null = null): Task => ({
  id,
  title: id,
  deadline: deadline?.toISOString() ?? null,
  completedAt,
  createdAt: now.toISOString(),
});

describe('findNextTaskIds', () => {
  it('returns the incomplete task with the soonest upcoming deadline', () => {
    const tasks = [
      task('overdue', new Date(2026, 11, 3, 7, 0)),
      task('later', new Date(2026, 11, 4, 9, 0)),
      task('next', new Date(2026, 11, 3, 9, 30)),
      task('no-deadline', null),
    ];
    expect(findNextTaskIds(tasks, now)).toEqual(new Set(['next']));
  });

  it('returns every task sharing the soonest deadline', () => {
    const deadline = new Date(2026, 11, 3, 14, 0);
    expect(findNextTaskIds([task('a', deadline), task('b', deadline)], now)).toEqual(new Set(['a', 'b']));
  });

  it('ignores completed tasks', () => {
    const tasks = [task('done', new Date(2026, 11, 3, 9, 0), now.toISOString()), task('next', new Date(2026, 11, 3, 10, 0))];
    expect(findNextTaskIds(tasks, now)).toEqual(new Set(['next']));
  });

  it('returns nothing when no task is upcoming', () => {
    expect(findNextTaskIds([task('overdue', new Date(2026, 11, 2)), task('no-deadline', null)], now)).toEqual(new Set());
  });
});
