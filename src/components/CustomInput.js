import React, {useMemo} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';
import AuthTextInput from './AuthTextInput';

const CustomInput = props => <AuthTextInput {...props} />;

export const EmptyListMessage = ({
  title,
  description,
  icon = 'file-tray-outline',
}) => {
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        emptyWrap: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: scale(spacing.screenPadding),
          paddingVertical: verticalScale(48),
        },
        iconWrap: {
          width: scale(64),
          height: scale(64),
          borderRadius: radius.full,
          backgroundColor: colors.primaryLight,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: verticalScale(16),
        },
        emptyTitle: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(18),
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
          textAlign: 'center',
        },
        emptyText: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          textAlign: 'center',
          lineHeight: moderateScale(20),
        },
      }),
    [colors],
  );

  return (
    <View style={styles.emptyWrap}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={moderateScale(28)} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? <Text style={styles.emptyText}>{description}</Text> : null}
    </View>
  );
};

export const LoadingView = ({message}) => {
  const {colors} = useTheme();

  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.loadingText, {color: colors.textSecondary}]}>
        {message || '...'}
      </Text>
    </View>
  );
};

export const InfoBadge = ({label, tone = 'info'}) => {
  const {colors} = useTheme();
  const toneMap = {
    info: {bg: colors.infoLight, text: colors.info},
    success: {bg: colors.successLight, text: colors.success},
    warning: {bg: colors.warningLight, text: colors.warning},
    danger: {bg: colors.errorLight, text: colors.error},
  };
  const palette = toneMap[tone] || toneMap.info;

  return (
    <View style={[styles.badge, {backgroundColor: palette.bg}]}>
      <Text style={[styles.badgeText, {color: palette.text}]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(24),
    gap: verticalScale(12),
  },
  loadingText: {
    fontFamily: FONTS.regular,
    fontSize: moderateScale(14),
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
  },
  badgeText: {
    fontFamily: FONTS.semiBold,
    fontSize: moderateScale(11),
  },
});

export default CustomInput;
