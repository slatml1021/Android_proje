import React, {useMemo} from 'react';
import {Dimensions, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {PieChart} from 'react-native-chart-kit';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {TRANSACTION_TYPES} from '../constants/transactionTypes';
import useTheme from '../hooks/useTheme';
import {useAppSelector} from '../redux/hooks';
import {getCategoryLabel} from '../utils/categoryLabel';

type CategoryChartSlice = {
  category: string;
  amount: number;
  percentage: number;
};

const ExpenseDistributionChart = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {items} = useAppSelector(state => state.budget);
  const chartWidth = Dimensions.get('window').width - scale(64);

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
          alignItems: 'center',
        },
        title: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
          alignSelf: 'flex-start',
        },
        subtitle: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(16),
          lineHeight: moderateScale(18),
          alignSelf: 'flex-start',
        },
        emptyText: {
          fontSize: moderateScale(14),
          color: colors.textMuted,
          textAlign: 'center',
          paddingVertical: verticalScale(12),
          alignSelf: 'stretch',
        },
        legendList: {
          alignSelf: 'stretch',
          marginTop: verticalScale(8),
        },
        legendRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(8),
        },
        legendLabelGroup: {
          flexDirection: 'row',
          alignItems: 'center',
          flex: 1,
          paddingRight: scale(8),
        },
        legendDot: {
          width: scale(10),
          height: scale(10),
          borderRadius: scale(5),
          marginRight: scale(8),
        },
        legendLabel: {
          fontSize: moderateScale(13),
          color: colors.textPrimary,
          flexShrink: 1,
        },
        legendPercentage: {
          fontSize: moderateScale(13),
          fontWeight: '700',
          color: colors.expenseRed,
        },
      }),
    [colors],
  );

  const getCategoryColor = (category: string, index: number) => {
    const palette = colors.categoryChartColors as Record<string, string>;
    return palette[category] ?? colors.chartPalette[index % colors.chartPalette.length];
  };

  const categoryData = useMemo(() => {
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
      .sort((first, second) => second.amount - first.amount) as CategoryChartSlice[];
  }, [items]);

  const pieChartData = useMemo(
    () =>
      categoryData.map((item, index) => ({
        name: getCategoryLabel(item.category, t),
        population: item.amount,
        color: getCategoryColor(item.category, index),
        legendFontColor: colors.textSecondary,
        legendFontSize: moderateScale(12),
      })),
    [categoryData, colors, t],
  );

  const chartConfig = useMemo(
    () => ({
      color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
      labelColor: () => colors.textSecondary,
    }),
    [colors],
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('dashboard.expenseDistribution')}</Text>
      <Text style={styles.subtitle}>
        {t('dashboard.expenseDistributionSubtitle')}
      </Text>

      {categoryData.length === 0 ? (
        <Text style={styles.emptyText}>{t('dashboard.noExpenseChartData')}</Text>
      ) : (
        <>
          <PieChart
            data={pieChartData}
            width={chartWidth}
            height={verticalScale(220)}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft={`${scale(16)}`}
            absolute
            hasLegend={false}
          />

          <View style={styles.legendList}>
            {categoryData.map((item, index) => (
              <View key={item.category} style={styles.legendRow}>
                <View style={styles.legendLabelGroup}>
                  <View
                    style={[
                      styles.legendDot,
                      {backgroundColor: getCategoryColor(item.category, index)},
                    ]}
                  />
                  <Text style={styles.legendLabel}>
                    {getCategoryLabel(item.category, t)}
                  </Text>
                </View>
                <Text style={styles.legendPercentage}>
                  {item.percentage.toFixed(1)}%
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

export default ExpenseDistributionChart;
