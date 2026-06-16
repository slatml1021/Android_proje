import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';

type SummaryCardProps = {
  label: string;
  value: string;
  subtitle?: string;
  accentColor?: string;
  icon?: string;
};

const SummaryCard = ({
  label,
  value,
  subtitle,
  accentColor,
  icon,
}: SummaryCardProps) => {
  const {colors} = useTheme();
  const borderColor = accentColor ?? colors.primary;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: scale(14),
          paddingVertical: verticalScale(14),
          paddingHorizontal: scale(16),
          marginBottom: verticalScale(10),
          borderLeftWidth: 4,
          borderLeftColor: borderColor,
          shadowColor: colors.shadow,
          shadowOffset: {width: 0, height: 3},
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 3,
        },
        iconWrap: {
          width: scale(40),
          height: scale(40),
          borderRadius: scale(20),
          backgroundColor: colors.primaryLight,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: scale(12),
        },
        iconText: {
          fontSize: moderateScale(18),
        },
        content: {
          flex: 1,
        },
        label: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          fontWeight: '600',
          marginBottom: verticalScale(2),
        },
        value: {
          fontSize: moderateScale(20),
          fontWeight: '700',
          color: colors.textPrimary,
        },
        subtitle: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
          lineHeight: moderateScale(16),
        },
      }),
    [borderColor, colors],
  );

  return (
    <View style={styles.card}>
      {icon ? (
        <View style={styles.iconWrap}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
      ) : null}
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
};

export default SummaryCard;
