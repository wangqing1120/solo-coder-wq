import { differenceInDays, isWeekend, addDays, startOfDay, endOfDay } from 'date-fns';

export function calculateLeaveDays(startDate: string, endDate: string): number {
  const start = startOfDay(new Date(startDate));
  const end = endOfDay(new Date(endDate));

  if (start > end) {
    return 0;
  }

  let days = 0;
  let current = new Date(start);

  while (current <= end) {
    if (!isWeekend(current)) {
      days++;
    }
    current = addDays(current, 1);
  }

  return days;
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDateTime(date: Date): string {
  return date.toISOString().replace('T', ' ').substring(0, 19);
}
