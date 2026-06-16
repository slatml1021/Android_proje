import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import {TRANSACTION_TYPES} from '../constants/transactionTypes';

type TransactionType = typeof TRANSACTION_TYPES.INCOME | typeof TRANSACTION_TYPES.EXPENSE;

type TransactionTypeSelectorProps = {
  label: string;
  value: TransactionType;
  onChange: (value: TransactionType) => void;
  error?: string;
};

const TransactionTypeSelector = ({
  label,
  value,
  onChange,
  error,
}: TransactionTypeSelectorProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrapper: {
          marginBottom: verticalScale(16),
        },
        label: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        segmentContainer: {
          flexDirection: 'row',
          backgroundColor: colors.inputBackground,
          borderRadius: scale(12),
          padding: scale(4),
          borderWidth: 1,
          borderColor: colors.inputBorder,
          gap: scale(4),
        },
        segment: {
          flex: 1,
          paddingVertical: verticalScale(12),
          borderRadius: scale(10),
          alignItems: 'center',
          borderWidth: 1,
          borderColor: colors.transparent,
        },
        segmentText: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textSecondary,
        },
        segmentTextActive: {
          color: colors.textLight,
        },
        errorText: {
          marginTop: verticalScale(6),
          fontSize: moderateScale(12),
          color: colors.error,
        },
      }),
    [colors],
  );

  const options = [
    {
      key: TRANSACTION_TYPES.INCOME,
      label: t('expenses.typeIncome'),
      activeColor: colors.incomeGreen,
    },
    {
      key: TRANSACTION_TYPES.EXPENSE,
      label: t('expenses.typeExpense'),
      activeColor: colors.expenseRed,
    },
  ] as const;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.segmentContainer}>
        {options.map(option => {
          const isActive = value === option.key;

          return (
            <Pressable
              key={option.key}
              style={[
                styles.segment,
                isActive && {
                  backgroundColor: option.activeColor,
                  borderColor: option.activeColor,
                },
              ]}
              onPress={() => onChange(option.key)}>
              <Text
                style={[
                  styles.segmentText,
                  isActive && styles.segmentTextActive,
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

export default TransactionTypeSelector;
