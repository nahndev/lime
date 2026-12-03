import { startOfDay } from './date-range';

const RELATIVE_DAYS: Record<number, string> = { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
const MS_PER_DAY = 86_400_000;

export function formatStartAt(startAt: Date, now = new Date()) {
  const dayDiff = Math.round((startOfDay(startAt).getTime() - startOfDay(now).getTime()) / MS_PER_DAY);
  const day =
    RELATIVE_DAYS[dayDiff] ??
    startAt.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: startAt.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    });
  const time = startAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${time}`;
}
