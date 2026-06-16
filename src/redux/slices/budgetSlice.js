import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {getBudgetSettings} from '../../services/database/sqliteDatabase';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';

const calculateBudgetTotals = items => {
  const totals = items.reduce(
    (acc, item) => {
      const amount = Number(item.amount ?? 0);

      if (item.type === TRANSACTION_TYPES.INCOME) {
        acc.totalIncome += amount;
      } else {
        acc.totalExpense += amount;
      }

      return acc;
    },
    {totalIncome: 0, totalExpense: 0},
  );

  return {
    ...totals,
    currentBalance: totals.totalIncome - totals.totalExpense,
    totalSpent: totals.totalExpense,
  };
};

export const fetchBudgetItems = createAsyncThunk(
  'budget/fetchBudgetItems',
  async (userId, {rejectWithValue}) => {
    try {
      const items = await DatabaseSyncService.readItems(userId);
      const settings = getBudgetSettings(userId);

      return {
        items,
        monthlyBudget: settings.monthlyBudget,
        lastSyncedAt: new Date().toISOString(),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const syncBudgetItems = createAsyncThunk(
  'budget/syncBudgetItems',
  async (userId, {rejectWithValue}) => {
    try {
      const items = await DatabaseSyncService.fullSync(userId);
      const settings = getBudgetSettings(userId);

      return {
        items,
        monthlyBudget: settings.monthlyBudget,
        lastSyncedAt: new Date().toISOString(),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const addBudgetItem = createAsyncThunk(
  'budget/addBudgetItem',
  async ({userId, data}, {rejectWithValue}) => {
    try {
      const item = await DatabaseSyncService.addBudgetData(userId, data);
      return item;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const updateBudgetItem = createAsyncThunk(
  'budget/updateBudgetItem',
  async ({userId, itemId, data}, {rejectWithValue}) => {
    try {
      const item = await DatabaseSyncService.updateItem(userId, itemId, data);
      return item;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const deleteBudgetItem = createAsyncThunk(
  'budget/deleteBudgetItem',
  async ({userId, itemId}, {rejectWithValue}) => {
    try {
      await DatabaseSyncService.deleteItem(userId, itemId);
      return itemId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const markBudgetItemAsPaid = createAsyncThunk(
  'budget/markBudgetItemAsPaid',
  async ({userId, itemId}, {rejectWithValue}) => {
    try {
      const item = await DatabaseSyncService.markItemAsPaid(userId, itemId);
      return item;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const setMonthlyBudget = createAsyncThunk(
  'budget/setMonthlyBudget',
  async ({userId, monthlyBudget}, {rejectWithValue}) => {
    try {
      DatabaseSyncService.saveBudgetSettings(userId, monthlyBudget);
      return Number(monthlyBudget);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const initialState = {
  items: [],
  monthlyBudget: 0,
  totalIncome: 0,
  totalExpense: 0,
  currentBalance: 0,
  totalSpent: 0,
  loading: false,
  syncing: false,
  error: null,
  lastSyncedAt: null,
};

const applyBudgetTotals = (state, items) => {
  const totals = calculateBudgetTotals(items);
  state.totalIncome = totals.totalIncome;
  state.totalExpense = totals.totalExpense;
  state.currentBalance = totals.currentBalance;
  state.totalSpent = totals.totalSpent;
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    clearBudgetState() {
      return initialState;
    },
    clearBudgetError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBudgetItems.pending, (state, action) => {
        if (state.items.length === 0) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchBudgetItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.monthlyBudget = action.payload.monthlyBudget;
        applyBudgetTotals(state, action.payload.items);
        state.lastSyncedAt = action.payload.lastSyncedAt;
      })
      .addCase(fetchBudgetItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(syncBudgetItems.pending, state => {
        state.syncing = true;
        state.error = null;
      })
      .addCase(syncBudgetItems.fulfilled, (state, action) => {
        state.syncing = false;
        state.items = action.payload.items;
        state.monthlyBudget = action.payload.monthlyBudget;
        applyBudgetTotals(state, action.payload.items);
        state.lastSyncedAt = action.payload.lastSyncedAt;
      })
      .addCase(syncBudgetItems.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload;
      })
      .addCase(addBudgetItem.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addBudgetItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = [action.payload, ...state.items];
        applyBudgetTotals(state, state.items);
      })
      .addCase(addBudgetItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateBudgetItem.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBudgetItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.map(item =>
          item.id === action.payload.id ? action.payload : item,
        );
        applyBudgetTotals(state, state.items);
      })
      .addCase(updateBudgetItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteBudgetItem.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBudgetItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
        applyBudgetTotals(state, state.items);
      })
      .addCase(deleteBudgetItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(markBudgetItemAsPaid.fulfilled, (state, action) => {
        state.items = state.items.map(item =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(setMonthlyBudget.fulfilled, (state, action) => {
        state.monthlyBudget = action.payload;
      });
  },
});

export const {clearBudgetState, clearBudgetError} = budgetSlice.actions;
export default budgetSlice.reducer;
