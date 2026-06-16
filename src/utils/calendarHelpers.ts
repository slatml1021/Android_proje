import {BudgetItem} from '../redux/types';
import {TRANSACTION_TYPES} from '../constants/transactionTypes';

export type DayActivity = {
  income: number;
  expense: number;
  count: number;
};

export const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseDateKey = (dateKey: string): Date => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const isSameDateKey = (left: string, right: string): boolean => left === right;

export const buildCalendarWeeks = (
  viewMonth: Date,
  weekStartsOnMonday = true,
): (Date | null)[][] => {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  let offset = firstWeekday;
  if (weekStartsOnMonday) {
    offset = firstWeekday === 0 ? 6 : firstWeekday - 1;
  }

  const cells: (Date | null)[] = [];
  for (let index = 0; index < offset; index += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: (Date | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return weeks;
};

export const buildActivityMap = (items: BudgetItem[]): Map<string, DayActivity> => {
  const map = new Map<string, DayActivity>();

  items.forEach(item => {
    const dateKey = item.date?.slice(0, 10);
    if (!dateKey) {
      return;
    }

    const current = map.get(dateKey) ?? {income: 0, expense: 0, count: 0};
    const amount = Number(item.amount ?? 0);

    if (item.type === TRANSACTION_TYPES.INCOME) {
      current.income += amount;
    } else {
      current.expense += amount;
    }

    current.count += 1;
    map.set(dateKey, current);
  });

  return map;
};

export const filterItemsByDate = (
  items: BudgetItem[],
  dateKey: string,
): BudgetItem[] =>
  items
    .filter(item => item.date?.slice(0, 10) === dateKey)
    .sort((left, right) => Number(right.amount ?? 0) - Number(left.amount ?? 0));

export const summarizeDayItems = (items: BudgetItem[]) =>
  items.reduce(
    (totals, item) => {
      const amount = Number(item.amount ?? 0);
      if (item.type === TRANSACTION_TYPES.INCOME) {
        totals.income += amount;
      } else {
        totals.expense += amount;
      }
      return totals;
    },
    {income: 0, expense: 0},
  );
