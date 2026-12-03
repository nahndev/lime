const DAYS_PER_WEEK = 7;

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function startOfWeek(date: Date) {
  const mondayOffset = (date.getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return addDays(startOfDay(date), -mondayOffset);
}

export function addWeeks(date: Date, weeks: number) {
  return addDays(date, weeks * DAYS_PER_WEEK);
}

export function formatWeek(weekStart: Date) {
  const weekEnd = addDays(weekStart, DAYS_PER_WEEK - 1);
  const format = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('en-GB', options);
  return `${format(weekStart, { day: '2-digit', month: '2-digit' })} – ${format(weekEnd, { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
}
