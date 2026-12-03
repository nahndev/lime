import { describe, expect, it } from 'vitest';
import type { Task } from '../todo.types';
import { findTaskHighlights } from './find-task-highlights';

const now = new Date(2026, 11, 3, 11, 40);
const task = (id: string, startAt: Date | null, completedAt: string | null = null): Task => ({
  id,
  title: id,
  startAt: startAt?.toISOString() ?? null,
  completedAt,
  createdAt: now.toISOString(),
});

describe('findTaskHighlights', () => {
  it('runs the earliest open task and delays the other started ones', () => {
    const tasks = [
      task('running', new Date(2026, 11, 3, 11, 21)),
      task('update', new Date(2026, 11, 3, 11, 31)),
      task('demo', new Date(2026, 11, 3, 11, 31)),
      task('upcoming', new Date(2026, 11, 3, 13, 0)),
      task('no-start', null),
    ];
    expect(findTaskHighlights(tasks, now)).toEqual({
      currentIds: new Set(['running']),
      delayedIds: new Set(['update', 'demo']),
    });
  });

  it('runs the soonest upcoming task when none has started', () => {
    const tasks = [task('later', new Date(2026, 11, 4, 9, 0)), task('next', new Date(2026, 11, 3, 13, 0))];
    expect(findTaskHighlights(tasks, now)).toEqual({ currentIds: new Set(['next']), delayedIds: new Set() });
  });

  it('runs every task sharing the earliest start', () => {
    const startAt = new Date(2026, 11, 3, 11, 0);
    expect(findTaskHighlights([task('a', startAt), task('b', startAt)], now).currentIds).toEqual(new Set(['a', 'b']));
  });

  it('ignores completed tasks', () => {
    const tasks = [
      task('done', new Date(2026, 11, 3, 9, 0), now.toISOString()),
      task('running', new Date(2026, 11, 3, 11, 0)),
    ];
    expect(findTaskHighlights(tasks, now)).toEqual({ currentIds: new Set(['running']), delayedIds: new Set() });
  });

  it('highlights nothing without a scheduled open task', () => {
    expect(findTaskHighlights([task('no-start', null)], now)).toEqual({ currentIds: new Set(), delayedIds: new Set() });
  });
});
