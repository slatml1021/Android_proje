export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface BudgetItem {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  isPaid: boolean;
  date: string;
  note: string;
  description?: string;
  photoUri?: string | null;
  location?: {
    latitude: number;
    longitude: number;
    label?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  syncStatus: string;
}

export interface BudgetState {
  items: BudgetItem[];
  monthlyBudget: number;
  totalIncome: number;
  totalExpense: number;
  currentBalance: number;
  totalSpent: number;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  lastSyncedAt: string | null;
}

export interface SettingsState {
  themeMode: 'light' | 'dark' | 'system';
  language: 'tr' | 'en';
  currency: 'TRY' | 'USD' | 'EUR';
  hasSeenOnboarding: boolean;
}

export interface PlannedPayment {
  id: string;
  userId: string;
  title: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  name: string;
  price: number;
  renewalDate: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RootState {
  auth: AuthState;
  budget: BudgetState;
  settings: SettingsState;
}
