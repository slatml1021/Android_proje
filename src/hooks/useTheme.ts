import {useMemo} from 'react';
import {useColorScheme} from 'react-native';
import {getThemeColors} from '../constants/colors';
import {THEME_MODES} from '../redux/slices/settingsSlice';
import {useAppSelector} from '../redux/hooks';

export const useTheme = () => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const systemScheme = useColorScheme();

  const isDark = useMemo(() => {
    if (themeMode === THEME_MODES.SYSTEM) {
      return systemScheme === 'dark';
    }

    return themeMode === THEME_MODES.DARK;
  }, [themeMode, systemScheme]);

  const colors = useMemo(() => getThemeColors(isDark), [isDark]);

  return {
    colors,
    isDark,
    themeMode,
    systemScheme,
  };
};

export default useTheme;
