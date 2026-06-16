import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type Props = {
  greeting: string;
  subtitle: string;
  badgeLabel: string;
};

const DashboardHero = ({greeting, subtitle, badgeLabel}: Props) => {
  const {colors} = useTheme();
  const shadows = useMemo(() => getShadows(colors), [colors]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrapper: {
          position: 'relative',
          borderRadius: radius.xl,
          overflow: 'hidden',
          marginBottom: verticalScale(spacing.cardGap),
          ...shadows.heroShadow,
        },
        gradient: {
          paddingHorizontal: scale(spacing.screenPadding),
          paddingVertical: verticalScale(22),
        },
        greeting: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(26),
          color: colors.heroText,
          marginBottom: verticalScale(6),
        },
        subtitle: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(14),
          lineHeight: moderateScale(20),
          color: colors.heroTextMuted,
        },
        badgeRow: {
          flexDirection: 'row',
          marginTop: verticalScale(16),
        },
        badge: {
          backgroundColor: 'rgba(255,255,255,0.16)',
          borderRadius: radius.full,
          paddingHorizontal: scale(12),
          paddingVertical: verticalScale(6),
        },
        badgeText: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(12),
          color: colors.heroText,
        },
        heroIcon: {
          position: 'absolute',
          top: verticalScale(18),
          right: scale(18),
          width: scale(42),
          height: scale(42),
          borderRadius: radius.full,
          backgroundColor: 'rgba(255,255,255,0.16)',
          alignItems: 'center',
          justifyContent: 'center',
        },
      }),
    [colors, shadows.heroShadow],
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.heroIcon}>
        <Ionicons name="sparkles-outline" size={moderateScale(22)} color={colors.heroText} />
      </View>
      <LinearGradient
        colors={[colors.heroGradientStart, colors.heroGradientEnd]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.gradient}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeLabel}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default DashboardHero;
