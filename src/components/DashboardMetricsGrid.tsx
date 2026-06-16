import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type MetricItem = {
  id: string;
  label: string;
  value: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  onPress?: () => void;
};

type Props = {
  metrics: MetricItem[];
};

const DashboardMetricsGrid = ({metrics}: Props) => {
  const {colors} = useTheme();
  const {width, height} = useWindowDimensions();
  const isLandscape = width > height;
  const shadows = useMemo(() => getShadows(colors), [colors]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        grid: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          marginBottom: verticalScale(spacing.sm),
        },
        card: {
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          padding: scale(spacing.lg),
          marginBottom: verticalScale(spacing.cardGap),
          borderWidth: 1,
          borderColor: colors.border,
          minHeight: verticalScale(128),
          ...shadows.cardShadow,
        },
        iconWrap: {
          width: scale(36),
          height: scale(36),
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: verticalScale(10),
        },
        label: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(4),
        },
        value: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(18),
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        subtitle: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(11),
          color: colors.textMuted,
          lineHeight: moderateScale(15),
        },
        chevron: {
          position: 'absolute',
          right: scale(12),
          top: scale(12),
        },
      }),
    [colors, shadows.cardShadow],
  );

  return (
    <View style={styles.grid}>
      {metrics.map(metric => {
        const Wrapper = metric.onPress ? Pressable : View;

        return (
          <Wrapper
            key={metric.id}
            style={[styles.card, {width: isLandscape ? '31%' : '48%'}]}
            onPress={metric.onPress}>
            {metric.onPress ? (
              <Ionicons
                name="chevron-forward"
                size={moderateScale(16)}
                color={colors.textMuted}
                style={styles.chevron}
              />
            ) : null}
            <View
              style={[
                styles.iconWrap,
                {backgroundColor: `${metric.accentColor || colors.primary}18`},
              ]}>
              <Ionicons
                name={metric.icon}
                size={moderateScale(18)}
                color={metric.accentColor || colors.primary}
              />
            </View>
            <Text style={styles.label}>{metric.label}</Text>
            <Text
              style={[
                styles.value,
                metric.accentColor ? {color: metric.accentColor} : null,
              ]}
              numberOfLines={2}>
              {metric.value}
            </Text>
            {metric.subtitle ? (
              <Text style={styles.subtitle} numberOfLines={2}>
                {metric.subtitle}
              </Text>
            ) : null}
          </Wrapper>
        );
      })}
    </View>
  );
};

export default DashboardMetricsGrid;
