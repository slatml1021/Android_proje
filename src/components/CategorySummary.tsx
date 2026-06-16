import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {getCategoryIcon} from '../constants/categories';
import {TRANSACTION_TYPES} from '../constants/transactionTypes';
import useTheme from '../hooks/useTheme';
import {useAppSelector} from '../redux/hooks';
import {getCategoryLabel} from '../utils/categoryLabel';

type CategorySummaryItem = {
  category: string;
  amount: number;
  percentage: number;
};

const CategorySummary = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {items, totalExpense} = useAppSelector(state => state.budget);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.cardBackground,
          borderRadius: scale(12),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginTop: verticalScale(12),
        },
        title: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        subtitle: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(16),
          lineHeight: moderateScale(18),
        },
        emptyText: {
          fontSize: moderateScale(14),
          color: colors.textMuted,
          textAlign: 'center',
          paddingVertical: verticalScale(12),
        },
        row: {
          marginBottom: verticalScale(14),
        },
        rowHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(8),
        },
        labelGroup: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(8),
          flex: 1,
          paddingRight: scale(8),
        },
        icon: {
          fontSize: moderateScale(18),
        },
        categoryName: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textPrimary,
          flexShrink: 1,
        },
        percentage: {
          fontSize: moderateScale(14),
          fontWeight: '700',
          color: colors.expenseRed,
        },
        progressTrack: {
          height: verticalScale(8),
          backgroundColor: colors.divider,
          borderRadius: scale(999),
          overflow: 'hidden',
        },
        progressFill: {
          height: '100%',
          backgroundColor: colors.expenseRed,
          borderRadius: scale(999),
        },
        amountText: {
          marginTop: verticalScale(6),
          fontSize: moderateScale(12),
          color: colors.textSecondary,
        },
      }),
    [colors],
  );

  const categorySummary = useMemo(() => {
    const expenseItems = items.filter(
      item => item.type !== TRANSACTION_TYPES.INCOME,
    );

    const groupedTotals = expenseItems.reduce<Record<string, number>>(
      (accumulator, item) => {
        const categoryKey = item.category || 'other';
        const amount = Number(item.amount ?? 0);

        accumulator[categoryKey] = (accumulator[categoryKey] ?? 0) + amount;
        return accumulator;
      },
      {},
    );

    const expenseTotal = Object.values(groupedTotals).reduce(
      (sum, amount) => sum + amount,
      0,
    );

    return Object.entries(groupedTotals)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: expenseTotal > 0 ? (amount / expenseTotal) * 100 : 0,
      }))
      .sort((first, second) => second.amount - first.amount) as CategorySummaryItem[];
  }, [items]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('dashboard.categorySummary')}</Text>
      <Text style={styles.subtitle}>{t('dashboard.categorySummarySubtitle')}</Text>

      {categorySummary.length === 0 ? (
        <Text style={styles.emptyText}>{t('dashboard.noExpenseData')}</Text>
      ) : (
        categorySummary.map(item => (
          <View key={item.category} style={styles.row}>
            <View style={styles.rowHeader}>
              <View style={styles.labelGroup}>
                <Text style={styles.icon}>{getCategoryIcon(item.category)}</Text>
                <Text style={styles.categoryName}>
                  {getCategoryLabel(item.category, t)}
                </Text>
              </View>
              <Text style={styles.percentage}>{item.percentage.toFixed(1)}%</Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {width: `${Math.min(item.percentage, 100)}%`},
                ]}
              />
            </View>

            <Text style={styles.amountText}>
              {t('dashboard.categoryAmount', {
                amount: item.amount.toFixed(2),
                total: totalExpense.toFixed(2),
              })}
            </Text>
          </View>
        ))
      )}
    </View>
  );
};

export default CategorySummary;
