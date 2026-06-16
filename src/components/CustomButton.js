import React, {useMemo} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import useTheme from '../hooks/useTheme';

const VARIANTS = {
  primary: (colors, disabled) => ({
    backgroundColor: disabled ? colors.border : colors.primary,
    textColor: colors.textLight,
    borderColor: colors.primary,
    borderWidth: 0,
  }),
  secondary: (colors, disabled) => ({
    backgroundColor: disabled ? colors.divider : colors.primaryLight,
    textColor: colors.primary,
    borderColor: colors.primaryLight,
    borderWidth: 0,
  }),
  outline: (colors, disabled) => ({
    backgroundColor: colors.transparent,
    textColor: disabled ? colors.textMuted : colors.primary,
    borderColor: disabled ? colors.border : colors.primary,
    borderWidth: 1.5,
  }),
  danger: (colors, disabled) => ({
    backgroundColor: disabled ? colors.border : colors.danger,
    textColor: colors.textLight,
    borderColor: colors.danger,
    borderWidth: 0,
  }),
  ghost: (colors, disabled) => ({
    backgroundColor: colors.transparent,
    textColor: disabled ? colors.textMuted : colors.primary,
    borderColor: colors.transparent,
    borderWidth: 0,
  }),
};

const CustomButton = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon = null,
  style = undefined,
  textStyle = undefined,
}) => {
  const {colors} = useTheme();
  const shadows = useMemo(() => getShadows(colors), [colors]);
  const palette = VARIANTS[variant](colors, disabled || loading);
  const showShadow = variant === 'primary' || variant === 'danger';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        button: {
          minHeight: verticalScale(50),
          borderRadius: radius.md,
          paddingVertical: verticalScale(14),
          paddingHorizontal: scale(20),
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: scale(8),
          opacity: disabled || loading ? 0.65 : 1,
        },
        text: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(15),
          color: palette.textColor,
        },
      }),
    [disabled, loading, palette.textColor],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
          borderWidth: palette.borderWidth,
        },
        showShadow && !disabled && !loading ? shadows.buttonShadow : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.textColor} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <Text style={[styles.text, textStyle]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
};

export default CustomButton;
