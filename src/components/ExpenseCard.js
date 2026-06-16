import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';
import {getCategoryLabel, getExpenseDisplayTitle} from '../utils/categoryLabel';
import formatCurrency from '../utils/formatCurrency';
import {InfoBadge} from './CustomInput';

const CATEGORY_ICONS = {
  food: 'restaurant-outline',
  transport: 'car-outline',
  market: 'cart-outline',
  bill: 'receipt-outline',
  entertainment: 'game-controller-outline',
  health: 'medkit-outline',
  education: 'school-outline',
  other: 'ellipsis-horizontal-outline',
  salary: 'briefcase-outline',
  scholarship: 'school-outline',
  extra_income: 'cash-outline',
  freelance: 'laptop-outline',
  investment: 'trending-up-outline',
  gift: 'gift-outline',
  other_income: 'ellipsis-horizontal-outline',
};

const ExpenseCard = ({item, onPress, onDelete, language = 'tr', t}) => {
  const {colors} = useTheme();
  const shadows = useMemo(() => getShadows(colors), [colors]);
  const iconName =
    CATEGORY_ICONS[item.category] || CATEGORY_ICONS.other;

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
        row: {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: scale(12),
        },
        iconWrap: {
          width: scale(42),
          height: scale(42),
          borderRadius: radius.md,
          backgroundColor: colors.primaryLight,
          alignItems: 'center',
          justifyContent: 'center',
        },
        content: {
          flex: 1,
        },
        titleRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: scale(8),
        },
        title: {
          flex: 1,
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(16),
          color: colors.textPrimary,
        },
        amount: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(16),
        },
        income: {color: colors.incomeGreen},
        expense: {color: colors.textPrimary},
        meta: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        note: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textMuted,
          marginTop: verticalScale(4),
        },
        footer: {
          marginTop: verticalScale(12),
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        deleteBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(4),
          paddingVertical: verticalScale(4),
          paddingHorizontal: scale(8),
        },
        deleteText: {
          fontFamily: FONTS.semiBold,
          color: colors.danger,
          fontSize: moderateScale(12),
        },
      }),
    [colors, shadows.cardShadow],
  );

  const isIncome = item.type === 'income';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Ionicons
            name={iconName}
            size={moderateScale(20)}
            color={colors.primary}
          />
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {getExpenseDisplayTitle(item.title, item.category, t)}
            </Text>
            <Text style={[styles.amount, isIncome ? styles.income : styles.expense]}>
              {isIncome ? '+' : '−'}
              {formatCurrency(item.amount, language)}
            </Text>
          </View>
          <Text style={styles.meta}>
            {getCategoryLabel(item.category, t)} · {item.date}
          </Text>
          {item.note ? <Text style={styles.note} numberOfLines={2}>{item.note}</Text> : null}
        </View>
      </View>
      <View style={styles.footer}>
        <View style={{flexDirection: 'row', gap: scale(6)}}>
          {item.photoUri ? (
            <InfoBadge label={t('expenses.hasPhoto')} tone="info" />
          ) : null}
          {item.location?.label ? (
            <InfoBadge label={t('expenses.hasLocation')} tone="success" />
          ) : null}
        </View>
        {onDelete ? (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={onDelete}
            activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={moderateScale(14)} color={colors.danger} />
            <Text style={styles.deleteText}>{t('expenses.delete')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

export default ExpenseCard;
