import {useMemo} from 'react';
import {createTextStyles} from '../constants/typography';
import useTheme from './useTheme';

export const useTypography = () => {
  const {colors} = useTheme();

  const text = useMemo(() => createTextStyles(colors), [colors]);

  return {text};
};

export default useTypography;
