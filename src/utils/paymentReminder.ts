export const REMINDER_LOOKAHEAD_DAYS = 30;

export type ReminderStatus = 'overdue' | 'pending' | 'paid';

export const parseItemDate = (value: string): Date | null => {
  if (!value) {
    return null;
  }

  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

export const getReminderStatus = (
  dateValue: string,
  isPaid: boolean,
): ReminderStatus => {
  if (isPaid) {
    return 'paid';
  }

  const itemDate = parseItemDate(dateValue);
  if (!itemDate) {
    return 'pending';
  }

  const today = startOfDay(new Date());
  const dueDate = startOfDay(itemDate);

  if (dueDate < today) {
    return 'overdue';
  }

  return 'pending';
};

export const isReminderCandidate = (
  dateValue: string,
  isPaid: boolean,
  lookaheadDays = REMINDER_LOOKAHEAD_DAYS,
) => {
  if (isPaid) {
    return false;
  }

  const itemDate = parseItemDate(dateValue);
  if (!itemDate) {
    return false;
  }

  const today = startOfDay(new Date());
  const dueDate = startOfDay(itemDate);
  const maxDate = addDays(today, lookaheadDays);

  return dueDate <= maxDate;
};

export default getReminderStatus;
