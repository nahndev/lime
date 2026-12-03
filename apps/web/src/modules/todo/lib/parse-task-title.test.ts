import { describe, expect, it } from 'vitest';
import { findTimeTokens, parseTaskTitle } from './parse-task-title';

const now = new Date(2026, 11, 3, 8, 15);
const local = (month: number, day: number, hours = 0, minutes = 0, year = 2026) =>
  new Date(year, month - 1, day, hours, minutes);

describe('parseTaskTitle', () => {
  it('keeps a title without time info', () => {
    expect(parseTaskTitle('Write report', now)).toEqual({
      title: 'Write report',
      deadline: null,
    });
  });

  it.each([
    ['Send invoice 22/11', 'Send invoice', local(11, 22, 8, 15)],
    ['Send invoice 22-11-2027', 'Send invoice', local(11, 22, 8, 15, 2027)],
    ['Pay rent on 5/1/27', 'Pay rent', local(1, 5, 8, 15, 2027)],
  ])('detects a date in %s and uses the current time', (input, title, deadline) => {
    expect(parseTaskTitle(input, now)).toEqual({ title, deadline });
  });

  it.each([
    ['Standup 12:20', 'Standup', local(12, 3, 12, 20)],
    ['Call client at 3pm', 'Call client', local(12, 3, 15)],
    ['Review at 9:05am', 'Review', local(12, 3, 9, 5)],
  ])('detects a time in %s', (input, title, deadline) => {
    expect(parseTaskTitle(input, now)).toEqual({ title, deadline });
  });

  it.each([
    ['Buy milk tomorrow', 'Buy milk', local(12, 4, 8, 15)],
    ['Check mail today', 'Check mail', local(12, 3, 8, 15)],
    ['Sync team yesterday', 'Sync team', local(12, 2, 8, 15)],
  ])('detects a relative word in %s and uses the current time', (input, title, deadline) => {
    expect(parseTaskTitle(input, now)).toEqual({ title, deadline });
  });

  it('uses the current time for "now"', () => {
    expect(parseTaskTitle('Fix bug now', now)).toEqual({ title: 'Fix bug', deadline: now });
  });

  it('combines a date or word with a time', () => {
    expect(parseTaskTitle('Demo 22/12 14:00', now)).toMatchObject({ title: 'Demo', deadline: local(12, 22, 14) });
    expect(parseTaskTitle('Tomorrow review PR 10:00', now)).toMatchObject({
      title: 'review PR',
      deadline: local(12, 4, 10),
    });
  });

  it('ignores invalid dates and times', () => {
    expect(parseTaskTitle('Ticket 31/02', now).deadline).toBeNull();
    expect(parseTaskTitle('Ticket 25:00', now).deadline).toBeNull();
  });

  it('does not match time words inside other words', () => {
    expect(parseTaskTitle('Read the nowhere man', now).deadline).toBeNull();
    expect(parseTaskTitle('Snow report', now).deadline).toBeNull();
  });

  it('keeps the original title when only time info is given', () => {
    expect(parseTaskTitle('Tomorrow', now)).toMatchObject({ title: 'Tomorrow', deadline: null });
  });
});

describe('findTimeTokens', () => {
  it('returns the ranges of the detected time info', () => {
    expect(findTimeTokens('Demo 22/12 at 14:00 tomorrow', now)).toEqual([
      { start: 5, end: 10 },
      { start: 11, end: 19 },
      { start: 20, end: 28 },
    ]);
  });

  it('ignores invalid dates', () => {
    expect(findTimeTokens('Ticket 31/02', now)).toEqual([]);
  });

  it('keeps an invalid date in the title', () => {
    expect(parseTaskTitle('Ticket 31/02 tomorrow', now)).toEqual({ title: 'Ticket 31/02', deadline: local(12, 4, 8, 15) });
  });
});
