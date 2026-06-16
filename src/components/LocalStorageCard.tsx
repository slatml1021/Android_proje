import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import useTheme from '../hooks/useTheme';

type Summary = {
  expenseCount: number;
  pendingCount: number;
  paymentCount: number;
  subscriptionCount: number;
  hasMedia: boolean;
};

type Props = {
  summary: Summary;
};

const LocalStorageCard = ({summary}: Props) => {
  const {t} = useTranslation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: verticalScale(16),
        },
        headerRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(10),
          marginBottom: verticalScale(12),
        },
        title: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(16),
          color: colors.textPrimary,
        },
        subtitle: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginBottom: verticalScale(12),
        },
        row: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: verticalScale(8),
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        rowLast: {
          borderBottomWidth: 0,
        },
        label: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
        },
        value: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(13),
          color: colors.textPrimary,
        },
        pending: {
          color: colors.warning,
        },
      }),
    [colors],
  );

  const rows = [
    {label: t('profile.localExpenses'), value: summary.expenseCount},
    {label: t('profile.localPayments'), value: summary.paymentCount},
    {label: t('profile.localSubscriptions'), value: summary.subscriptionCount},
    {
      label: t('profile.localPendingSync'),
      value: summary.pendingCount,
      highlight: summary.pendingCount > 0,
    },
    {
      label: t('profile.localMedia'),
      value: summary.hasMedia ? t('common.success') : t('common.noneYet'),
    },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="server-outline" size={moderateScale(20)} color={colors.primary} />
        <Text style={styles.title}>{t('profile.localStorageTitle')}</Text>
      </View>
      <Text style={styles.subtitle}>{t('profile.localStorageHint')}</Text>
      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[styles.row, index === rows.length - 1 ? styles.rowLast : null]}>
          <Text style={styles.label}>{row.label}</Text>
          <Text style={[styles.value, row.highlight ? styles.pending : null]}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default LocalStorageCard;
