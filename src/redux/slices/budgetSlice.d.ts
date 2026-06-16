import {AsyncThunk} from '@reduxjs/toolkit';
import {BudgetItem} from '../types';

type BudgetFetchResult = {
  items: BudgetItem[];
  monthlyBudget: number;
  lastSyncedAt: string;
};

type BudgetItemPayload = Record<string, unknown>;

export declare const fetchBudgetItems: AsyncThunk<
  BudgetFetchResult,
  string,
  {rejectValue: string}
>;

export declare const syncBudgetItems: AsyncThunk<
  BudgetFetchResult,
  string,
  {rejectValue: string}
>;

export declare const addBudgetItem: AsyncThunk<
  BudgetItem,
  {userId: string; data: BudgetItemPayload},
  {rejectValue: string}
>;

export declare const updateBudgetItem: AsyncThunk<
  BudgetItem,
  {userId: string; itemId: string; data: BudgetItemPayload},
  {rejectValue: string}
>;

export declare const deleteBudgetItem: AsyncThunk<
  string,
  {userId: string; itemId: string},
  {rejectValue: string}
>;

export declare const markBudgetItemAsPaid: AsyncThunk<
  BudgetItem,
  {userId: string; itemId: string},
  {rejectValue: string}
>;

export declare const setMonthlyBudget: AsyncThunk<
  number,
  {userId: string; monthlyBudget: number},
  {rejectValue: string}
>;

export declare const clearBudgetState: () => {type: string};
