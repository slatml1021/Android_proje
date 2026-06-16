import React, {useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {verticalScale} from 'react-native-size-matters';
import SummaryCard from './SummaryCard';
import useTheme from '../hooks/useTheme';

type Props = {
  monthlyBudget: number;
  totalExpense: number;
  remainingBudget: number;
  formatCurrency: (value: number) => string;
};

const BudgetSummaryCard = ({
  monthlyBudget,
  totalExpense,
  remainingBudget,
  formatCurrency,
}: Props) => {
  const {t} = useTranslation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          marginBottom: verticalScale(16),
        },
      }),
    [],
  );

  return (
    <View style={styles.container}>
      <SummaryCard
        label={t('dashboard.metricTotalBudget')}
        value={
          monthlyBudget > 0
            ? formatCurrency(monthlyBudget)
            : t('dashboard.budgetNotSet')
        }
        subtitle={t('dashboard.metricTotalBudgetHint')}
        accentColor={colors.primary}
        icon="💰"
      />
      <SummaryCard
        label={t('dashboard.metricTotalExpense')}
        value={formatCurrency(totalExpense)}
        subtitle={t('dashboard.metricTotalExpenseHint')}
        accentColor={colors.expenseRed}
        icon="📉"
      />
      <SummaryCard
        label={t('dashboard.metricRemainingBudget')}
        value={formatCurrency(remainingBudget)}
        subtitle={t('dashboard.metricRemainingBudgetHint')}
        accentColor={colors.accent}
        icon="✅"
      />
    </View>
  );
};

export default BudgetSummaryCard;
