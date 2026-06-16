import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import getShadows from '../constants/shadows';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';
import {BudgetItem} from '../redux/types';
import {getCategoryLabel, getExpenseDisplayTitle} from '../utils/categoryLabel';
import {
  buildActivityMap,
  buildCalendarWeeks,
  filterItemsByDate,
  parseDateKey,
  summarizeDayItems,
  toDateKey,
} from '../utils/calendarHelpers';
import {formatDisplayDate} from '../utils/dateHelpers';
import formatCurrency from '../utils/formatCurrency';

type Props = {
  items: BudgetItem[];
  onItemPress?: (item: BudgetItem) => void;
};

const DashboardCalendar = ({items, onItemPress}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const shadows = useMemo(() => getShadows(colors), [colors]);
  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const weekStartsOnMonday = i18n.language === 'tr';
  const locale = i18n.language === 'tr' ? 'tr-TR' : 'en-US';
  const weekdayLabels = useMemo(
    () => t('dashboard.calendar.weekdays', {returnObjects: true}) as string[],
    [t],
  );

  const activityMap = useMemo(() => buildActivityMap(items), [items]);
  const weeks = useMemo(
    () => buildCalendarWeeks(viewMonth, weekStartsOnMonday),
    [viewMonth, weekStartsOnMonday],
  );

  const selectedItems = useMemo(
    () => filterItemsByDate(items, selectedDateKey),
    [items, selectedDateKey],
  );
  const selectedTotals = useMemo(
    () => summarizeDayItems(selectedItems),
    [selectedItems],
  );

  const monthLabel = viewMonth.toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: scale(spacing.lg),
          marginBottom: verticalScale(spacing.sectionGap),
          ...shadows.cardShadow,
        },
        headerRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: verticalScale(4),
        },
        title: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(17),
          color: colors.textPrimary,
        },
        subtitle: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginBottom: verticalScale(14),
        },
        monthRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: verticalScale(12),
        },
        monthLabel: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(15),
          color: colors.textPrimary,
          textTransform: 'capitalize',
        },
        navBtn: {
          width: scale(34),
          height: scale(34),
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        },
        weekdayRow: {
          flexDirection: 'row',
          marginBottom: verticalScale(8),
        },
        weekdayCell: {
          flex: 1,
          textAlign: 'center',
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(11),
          color: colors.textMuted,
        },
        weekRow: {
          flexDirection: 'row',
          marginBottom: verticalScale(6),
        },
        dayCell: {
          flex: 1,
          alignItems: 'center',
          paddingVertical: verticalScale(6),
        },
        dayButton: {
          width: scale(36),
          height: scale(36),
          borderRadius: radius.full,
          alignItems: 'center',
          justifyContent: 'center',
        },
        dayText: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(13),
        },
        dotRow: {
          flexDirection: 'row',
          gap: scale(3),
          marginTop: verticalScale(2),
          minHeight: verticalScale(6),
        },
        dot: {
          width: scale(5),
          height: scale(5),
          borderRadius: radius.full,
        },
        breakdownHeader: {
          marginTop: verticalScale(16),
          paddingTop: verticalScale(16),
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
        breakdownTitle: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(15),
          color: colors.textPrimary,
          marginBottom: verticalScale(10),
        },
        summaryRow: {
          flexDirection: 'row',
          gap: scale(8),
          marginBottom: verticalScale(12),
        },
        summaryCard: {
          flex: 1,
          backgroundColor: colors.background,
          borderRadius: radius.md,
          padding: scale(10),
          borderWidth: 1,
          borderColor: colors.border,
        },
        summaryLabel: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(11),
          color: colors.textMuted,
          marginBottom: verticalScale(2),
        },
        summaryValue: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(13),
        },
        emptyText: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textMuted,
          textAlign: 'center',
          paddingVertical: verticalScale(12),
        },
        itemRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: verticalScale(10),
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        itemTitle: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(14),
          color: colors.textPrimary,
        },
        itemMeta: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(2),
        },
        itemAmount: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(14),
        },
      }),
    [colors, shadows.cardShadow],
  );

  const shiftMonth = (delta: number) => {
    setViewMonth(current => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const renderDay = (date: Date | null, index: number) => {
    if (!date) {
      return <View key={`empty-${index}`} style={styles.dayCell} />;
    }

    const dateKey = toDateKey(date);
    const activity = activityMap.get(dateKey);
    const isSelected = selectedDateKey === dateKey;
    const isToday = todayKey === dateKey;

    return (
      <View key={dateKey} style={styles.dayCell}>
        <Pressable
          style={[
            styles.dayButton,
            isSelected && {backgroundColor: colors.primary},
            isToday && !isSelected && {borderWidth: 1, borderColor: colors.primary},
          ]}
          onPress={() => setSelectedDateKey(dateKey)}>
          <Text
            style={[
              styles.dayText,
              {
                color: isSelected
                  ? colors.textLight
                  : isToday
                    ? colors.primary
                    : colors.textPrimary,
              },
            ]}>
            {date.getDate()}
          </Text>
        </Pressable>
        <View style={styles.dotRow}>
          {activity?.expense ? (
            <View style={[styles.dot, {backgroundColor: colors.expenseRed}]} />
          ) : null}
          {activity?.income ? (
            <View style={[styles.dot, {backgroundColor: colors.incomeGreen}]} />
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t('dashboard.calendar.title')}</Text>
        <Pressable style={styles.navBtn} onPress={() => setSelectedDateKey(todayKey)}>
          <Ionicons name="today-outline" size={moderateScale(16)} color={colors.primary} />
        </Pressable>
      </View>
      <Text style={styles.subtitle}>{t('dashboard.calendar.subtitle')}</Text>

      <View style={styles.monthRow}>
        <Pressable style={styles.navBtn} onPress={() => shiftMonth(-1)}>
          <Ionicons name="chevron-back" size={moderateScale(18)} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.monthLabel}>{monthLabel}</Text>
        <Pressable style={styles.navBtn} onPress={() => shiftMonth(1)}>
          <Ionicons name="chevron-forward" size={moderateScale(18)} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {weekdayLabels.map(label => (
          <Text key={label} style={styles.weekdayCell}>
            {label}
          </Text>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View key={`week-${weekIndex}`} style={styles.weekRow}>
          {week.map((date, dayIndex) => renderDay(date, dayIndex))}
        </View>
      ))}

      <View style={styles.breakdownHeader}>
        <Text style={styles.breakdownTitle}>
          {t('dashboard.calendar.dayBreakdown', {
            date: formatDisplayDate(parseDateKey(selectedDateKey).toISOString(), locale),
          })}
        </Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>{t('dashboard.calendar.totalIncome')}</Text>
            <Text style={[styles.summaryValue, {color: colors.incomeGreen}]}>
              {formatCurrency(selectedTotals.income, i18n.language)}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>{t('dashboard.calendar.totalExpense')}</Text>
            <Text style={[styles.summaryValue, {color: colors.expenseRed}]}>
              {formatCurrency(selectedTotals.expense, i18n.language)}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>{t('dashboard.calendar.netBalance')}</Text>
            <Text style={[styles.summaryValue, {color: colors.primary}]}>
              {formatCurrency(selectedTotals.income - selectedTotals.expense, i18n.language)}
            </Text>
          </View>
        </View>

        {selectedItems.length > 0 ? (
          <>
            <Text style={[styles.summaryLabel, {marginBottom: verticalScale(8)}]}>
              {t('dashboard.calendar.transactionCount', {count: selectedItems.length})}
            </Text>
            {selectedItems.map(item => {
              const isIncome = item.type === 'income';
              return (
                <Pressable
                  key={item.id}
                  style={styles.itemRow}
                  onPress={() => onItemPress?.(item)}>
                  <View style={{flex: 1, paddingRight: scale(8)}}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {getExpenseDisplayTitle(item.title, item.category, t)}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {getCategoryLabel(item.category, t)}
                      {item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.itemAmount,
                      {color: isIncome ? colors.incomeGreen : colors.textPrimary},
                    ]}>
                    {isIncome ? '+' : '−'}
                    {formatCurrency(item.amount, i18n.language)}
                  </Text>
                </Pressable>
              );
            })}
          </>
        ) : (
          <Text style={styles.emptyText}>{t('dashboard.calendar.noTransactions')}</Text>
        )}
      </View>
    </View>
  );
};

export default DashboardCalendar;
