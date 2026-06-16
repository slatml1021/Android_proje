import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import authService from '../../services/firebase/authService';
import {getAuthErrorMessage} from '../../utils/authErrors';
import i18n from '../../i18n';
import {AuthUser, RootState} from '../types';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {clearBudgetState, fetchBudgetItems} from './budgetSlice';

type SignInPayload = {
  email: string;
  password: string;
};

type SignUpPayload = {
  email: string;
  password: string;
  displayName: string;
};

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export const signInWithEmail = createAsyncThunk<
  AuthUser | null,
  SignInPayload,
  {rejectValue: string}
>('auth/signInWithEmail', async ({email, password}, {rejectWithValue, dispatch}) => {
  try {
    const user = await authService.signInWithEmailAndPassword(email, password);

    if (user?.uid) {
      dispatch(fetchBudgetItems(user.uid));
    }

    return user;
  } catch (error) {
    return rejectWithValue(getAuthErrorMessage(error));
  }
});

export const signUpWithEmail = createAsyncThunk<
  AuthUser | null,
  SignUpPayload,
  {rejectValue: string}
>(
  'auth/signUpWithEmail',
  async ({email, password, displayName}, {rejectWithValue, dispatch}) => {
    try {
      const user = await authService.createUserWithEmailAndPassword(
        email,
        password,
        displayName,
      );

      if (user?.uid) {
        dispatch(fetchBudgetItems(user.uid));
      }

      return user;
    } catch (error) {
      return rejectWithValue(getAuthErrorMessage(error));
    }
  },
);

export const signOutUser = createAsyncThunk<
  null,
  void,
  {rejectValue: string}
>('auth/signOutUser', async (_, {rejectWithValue, dispatch, getState}) => {
  try {
    const userId = (getState() as RootState).auth.user?.uid;
    if (userId) {
      DatabaseSyncService.clearLocalUserData(userId);
    }
    dispatch(clearBudgetState());
    await authService.signOut();
    return null;
  } catch (error) {
    return rejectWithValue(getAuthErrorMessage(error));
  }
});

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    resetAuthState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(signInWithEmail.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signInWithEmail.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signInWithEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? i18n.t('authErrors.signInFailed');
      })
      .addCase(signUpWithEmail.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUpWithEmail.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signUpWithEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? i18n.t('authErrors.signUpFailed');
      })
      .addCase(signOutUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signOutUser.fulfilled, state => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(signOutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? i18n.t('authErrors.signOutFailed');
      });
  },
});

export const {setAuthUser, clearAuthError, resetAuthState} = authSlice.actions;
export default authSlice.reducer;
