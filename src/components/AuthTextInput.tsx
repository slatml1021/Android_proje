import React, {useMemo, useState} from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type AuthTextInputProps = TextInputProps & {
  label: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  numeric?: boolean;
};

const AuthTextInput = ({
  label,
  error,
  style,
  leftIcon,
  secureTextEntry,
  numeric,
  ...rest
}: AuthTextInputProps) => {
  const {colors} = useTheme();
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrapper: {
          marginBottom: verticalScale(spacing.inputGap),
        },
        label: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(8),
        },
        inputRow: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.inputBackground,
          borderWidth: 1.5,
          borderColor: error ? colors.danger : colors.inputBorder,
          borderRadius: radius.md,
          paddingHorizontal: scale(14),
        },
        leftIcon: {
          marginRight: scale(10),
        },
        input: {
          flex: 1,
          fontFamily: FONTS.regular,
          fontSize: moderateScale(15),
          color: colors.textPrimary,
          paddingVertical: verticalScale(14),
        },
        eyeButton: {
          padding: scale(4),
        },
        errorText: {
          marginTop: verticalScale(6),
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.danger,
        },
      }),
    [colors, error],
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={moderateScale(18)}
            color={colors.textMuted}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={hidden}
          keyboardType={numeric ? 'decimal-pad' : rest.keyboardType}
          {...rest}
        />
        {secureTextEntry ? (
          <Pressable
            style={styles.eyeButton}
            onPress={() => setHidden(prev => !prev)}
            hitSlop={8}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={moderateScale(18)}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

export default AuthTextInput;
