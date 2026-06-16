import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import formatCurrency from '../utils/formatCurrency';
import InfoBadge from './InfoBadge';

const PaymentCard = ({item, onPress, onMarkPaid, language = 'tr', t}) => {
  const {colors} = useTheme();
  const Wrapper = onPress ? Pressable : View;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: scale(14),
          padding: scale(16),
          marginBottom: verticalScale(10),
          borderWidth: 1,
          borderColor: colors.border,
        },
        title: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textPrimary,
        },
        meta: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        row: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: verticalScale(10),
        },
        amount: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.expenseRed,
        },
        action: {
          paddingVertical: verticalScale(6),
          paddingHorizontal: scale(10),
          borderRadius: scale(8),
          backgroundColor: colors.primaryLight,
        },
        actionText: {
          color: colors.primary,
          fontWeight: '600',
          fontSize: moderateScale(12),
        },
      }),
    [colors],
  );

  const isPaid = item.isPaid;
  const isOverdue = !isPaid && item.dueDate && new Date(item.dueDate) < new Date();

  return (
    <Wrapper style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>{item.dueDate}</Text>
      <View style={styles.row}>
        <Text style={styles.amount}>{formatCurrency(item.amount, language)}</Text>
        {isPaid ? (
          <InfoBadge label={t('payments.paid')} tone="success" />
        ) : isOverdue ? (
          <InfoBadge label={t('payments.overdue')} tone="danger" />
        ) : (
          <InfoBadge label={t('payments.pending')} tone="warning" />
        )}
      </View>
      {!isPaid && onMarkPaid ? (
        <Pressable style={styles.action} onPress={onMarkPaid}>
          <Text style={styles.actionText}>{t('payments.markPaid')}</Text>
        </Pressable>
      ) : null}
    </Wrapper>
  );
};

export default PaymentCard;
