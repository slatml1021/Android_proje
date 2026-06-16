import {moderateScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';

export const fontFamily = {
  regular: FONTS.regular,
  semiBold: FONTS.semiBold,
  bold: FONTS.bold,
  mono: FONTS.mono,
};

export const fontSize = {
  xs: moderateScale(12),
  sm: moderateScale(13),
  md: moderateScale(15),
  lg: moderateScale(17),
  xl: moderateScale(22),
  xxl: moderateScale(26),
  display: moderateScale(28),
  amount: moderateScale(24),
  amountLg: moderateScale(28),
};

export const lineHeight = {
  tight: moderateScale(18),
  normal: moderateScale(22),
  relaxed: moderateScale(26),
};

export const createTextStyles = colors => ({
  display: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.relaxed,
    color: colors.textPrimary,
  },
  screenTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    lineHeight: lineHeight.relaxed,
    color: colors.textPrimary,
  },
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.normal,
    color: colors.textPrimary,
  },
  cardTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    lineHeight: lineHeight.normal,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    lineHeight: lineHeight.normal,
    color: colors.textSecondary,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.tight,
    color: colors.textMuted,
  },
  amount: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.amount,
    lineHeight: lineHeight.relaxed,
    color: colors.textPrimary,
  },
  amountLg: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.amountLg,
    lineHeight: lineHeight.relaxed,
    color: colors.textPrimary,
  },
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.tight,
    color: colors.textSecondary,
  },
});

export default {
  fontFamily,
  fontSize,
  lineHeight,
  createTextStyles,
};
