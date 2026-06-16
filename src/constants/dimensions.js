import {scale, verticalScale, moderateScale} from 'react-native-size-matters';

export const spacing = {
  xs: scale(6),
  sm: scale(10),
  md: scale(16),
  lg: scale(22),
  xl: scale(28),
};

export const radius = {
  sm: scale(10),
  md: scale(14),
  lg: scale(20),
};

export const fontSize = {
  xs: moderateScale(11),
  sm: moderateScale(13),
  md: moderateScale(15),
  lg: moderateScale(18),
  xl: moderateScale(24),
  xxl: moderateScale(28),
};

export const iconSize = {
  sm: moderateScale(18),
  md: moderateScale(22),
  lg: moderateScale(28),
};

export {scale, verticalScale, moderateScale};
