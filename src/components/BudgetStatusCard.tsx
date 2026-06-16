import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type Props = {
  title: string;
  statusLabel: string;
  usageText: string;
  percent: number;
  tone: 'normal' | 'warning' | 'exceeded';
};

const BudgetStatusCard = ({
  title,
  statusLabel,
  usageText,
  percent,
  tone,
}: Props) => {
  const {colors} = useTheme();
  const shadows = useMemo(() => getShadows(colors), [colors]);

  const toneColor =
    tone === 'exceeded'
      ? colors.danger
      : tone === 'warning'
        ? colors.warning
        : colors.accent;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          padding: scale(spacing.lg),
          marginBottom: verticalScale(spacing.cardGap),
          borderWidth: 1,
          borderColor: colors.border,
          ...shadows.cardShadow,
        },
        headerRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(12),
        },
        title: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(17),
          color: colors.textPrimary,
        },
        statusPill: {
          backgroundColor: `${toneColor}18`,
          borderRadius: radius.full,
          paddingHorizontal: scale(10),
          paddingVertical: verticalScale(4),
        },
        statusText: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(12),
          color: toneColor,
        },
        usageText: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          marginBottom: verticalScale(12),
        },
        track: {
          height: verticalScale(8),
          backgroundColor: colors.divider,
          borderRadius: radius.full,
          overflow: 'hidden',
        },
        fill: {
          height: '100%',
          backgroundColor: toneColor,
          borderRadius: radius.full,
        },
        footer: {
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: verticalScale(10),
          gap: scale(6),
        },
        footerText: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textMuted,
        },
      }),
    [colors, shadows.cardShadow, toneColor],
  );

  const clampedPercent = Math.min(Math.max(percent, 0), 100);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>
      <Text style={styles.usageText}>{usageText}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, {width: `${clampedPercent}%`}]} />
      </View>
      <View style={styles.footer}>
        <Ionicons name="analytics-outline" size={moderateScale(14)} color={colors.textMuted} />
        <Text style={styles.footerText}>{`${clampedPercent}%`}</Text>
      </View>
    </View>
  );
};

export default BudgetStatusCard;
