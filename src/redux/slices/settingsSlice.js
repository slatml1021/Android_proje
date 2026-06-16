import {createSlice} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const CURRENCIES = {
  TRY: 'TRY',
  USD: 'USD',
  EUR: 'EUR',
};

export const ONBOARDING_KEY = '@has_seen_onboarding';
export const CURRENCY_KEY = '@selected_currency';

const initialState = {
  themeMode: THEME_MODES.SYSTEM,
  language: 'tr',
  currency: CURRENCIES.TRY,
  hasSeenOnboarding: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action) {
      state.themeMode = action.payload;
    },
    toggleDarkMode(state) {
      state.themeMode =
        state.themeMode === THEME_MODES.DARK
          ? THEME_MODES.LIGHT
          : THEME_MODES.DARK;
    },
    setLanguage(state, action) {
      state.language = action.payload;
    },
    setCurrency(state, action) {
      state.currency = action.payload;
      AsyncStorage.setItem(CURRENCY_KEY, action.payload).catch(() => {});
    },
    setHasSeenOnboarding(state, action) {
      state.hasSeenOnboarding = action.payload;
      AsyncStorage.setItem(ONBOARDING_KEY, String(action.payload)).catch(
        () => {},
      );
    },
  },
});

export const {
  setThemeMode,
  toggleDarkMode,
  setLanguage,
  setCurrency,
  setHasSeenOnboarding,
} = settingsSlice.actions;

export default settingsSlice.reducer;
