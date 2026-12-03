const RELATIVE_DAYS: Record<number, string> = { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
const MS_PER_DAY = 86_400_000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatDeadline(deadline: Date, now = new Date()) {
  const dayDiff = Math.round((startOfDay(deadline).getTime() - startOfDay(now).getTime()) / MS_PER_DAY);
  const day =
    RELATIVE_DAYS[dayDiff] ??
    deadline.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: deadline.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    });
  const time = deadline.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${time}`;
}

export function isOverdue(deadline: Date, now = new Date()) {
  return deadline < now;
}
