import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import MainContainer from '../../components/MainContainer';
import {getCategoryIcon} from '../../constants/categories';
import useTheme from '../../hooks/useTheme';
import {useAppSelector} from '../../redux/hooks';
import {BudgetItem} from '../../redux/types';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {getUpcomingBudgetItems} from '../../services/database/sqliteDatabase';
import {getCategoryLabel} from '../../utils/categoryLabel';
import {getReminderStatus} from '../../utils/paymentReminder';

const RemindersScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [reminders, setReminders] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          flex: 1,
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
        },
        title: {
          fontSize: moderateScale(24),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        subtitle: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          lineHeight: moderateScale(20),
          marginBottom: verticalScale(24),
        },
        emptyState: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: scale(24),
        },
        emptyTitle: {
          fontSize: moderateScale(18),
          fontWeight: '600',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        emptyText: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          textAlign: 'center',
          lineHeight: moderateScale(20),
        },
        listContent: {
          paddingBottom: verticalScale(24),
        },
        listItem: {
          backgroundColor: colors.surface,
          borderRadius: scale(12),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: verticalScale(12),
        },
        listItemSelected: {
          borderColor: colors.primary,
          backgroundColor: colors.primaryLight,
        },
        itemHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: scale(12),
        },
        titleRow: {
          flexDirection: 'row',
          alignItems: 'center',
          flex: 1,
          gap: scale(10),
        },
        icon: {
          fontSize: moderateScale(22),
        },
        itemInfo: {
          flex: 1,
        },
        itemTitle: {
          fontSize: moderateScale(16),
          fontWeight: '600',
          color: colors.textPrimary,
        },
        itemDate: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        itemAmount: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.expenseRed,
        },
        itemNote: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(8),
        },
        statusBadge: {
          alignSelf: 'flex-start',
          borderRadius: scale(999),
          paddingHorizontal: scale(10),
          paddingVertical: verticalScale(4),
          marginTop: verticalScale(10),
        },
        overdueBadge: {
          backgroundColor: colors.errorLight,
        },
        pendingBadge: {
          backgroundColor: colors.warningLight,
        },
        statusText: {
          fontSize: moderateScale(12),
          fontWeight: '700',
        },
        overdueText: {
          color: colors.expenseRed,
        },
        pendingText: {
          color: colors.warning,
        },
        paidButton: {
          marginTop: verticalScale(12),
          backgroundColor: colors.incomeGreen,
          borderRadius: scale(10),
          paddingVertical: verticalScale(12),
          alignItems: 'center',
        },
        paidButtonDisabled: {
          opacity: 0.7,
        },
        paidButtonText: {
          color: colors.textLight,
          fontSize: moderateScale(14),
          fontWeight: '700',
        },
      }),
    [colors],
  );

  const loadReminders = useCallback(() => {
    if (!user?.uid) {
      setReminders([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const items = getUpcomingBudgetItems(user.uid);
      setReminders(items);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  useFocusEffect(
    useCallback(() => {
      loadReminders();
    }, [loadReminders]),
  );

  const formatDate = useCallback(
    (value: string) => {
      const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoMatch) {
        const [, year, month, day] = isoMatch;
        const date = new Date(Number(year), Number(month) - 1, Number(day));
        return date.toLocaleDateString(i18n.language === 'tr' ? 'tr-TR' : 'en-US');
      }

      return value;
    },
    [i18n.language],
  );

  const formatAmount = (amount: number) =>
    Number(amount).toLocaleString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2,
    });

  const handleMarkAsPaid = async (itemId: string) => {
    if (!user?.uid) {
      return;
    }

    setMarkingPaidId(itemId);

    try {
      await DatabaseSyncService.markItemAsPaid(user.uid, itemId);

      showMessage({
        message: t('common.success'),
        description: t('reminders.markPaidSuccess'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });

      setSelectedId(null);
      loadReminders();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error ? error.message : t('reminders.markPaidFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    } finally {
      setMarkingPaidId(null);
    }
  };

  const getStatusStyle = (status: ReturnType<typeof getReminderStatus>) => {
    if (status === 'overdue') {
      return {
        badge: styles.overdueBadge,
        text: styles.overdueText,
        label: t('reminders.overdue'),
      };
    }

    return {
      badge: styles.pendingBadge,
      text: styles.pendingText,
      label: t('reminders.waiting'),
    };
  };

  const renderItem = ({item}: {item: BudgetItem}) => {
    const status = getReminderStatus(item.date, item.isPaid);
    const statusStyle = getStatusStyle(status);
    const isSelected = selectedId === item.id;

    return (
      <Pressable
        style={[styles.listItem, isSelected && styles.listItemSelected]}
        onPress={() => setSelectedId(isSelected ? null : item.id)}>
        <View style={styles.itemHeader}>
          <View style={styles.titleRow}>
            <Text style={styles.icon}>{getCategoryIcon(item.category)}</Text>
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>
                {getCategoryLabel(item.category, t)}
              </Text>
              <Text style={styles.itemDate}>{formatDate(item.date)}</Text>
            </View>
          </View>
          <Text style={styles.itemAmount}>{formatAmount(item.amount)}</Text>
        </View>

        {item.note ? <Text style={styles.itemNote}>{item.note}</Text> : null}

        <View style={[styles.statusBadge, statusStyle.badge]}>
          <Text style={[styles.statusText, statusStyle.text]}>
            {statusStyle.label}
          </Text>
        </View>

        {isSelected ? (
          <Pressable
            style={[
              styles.paidButton,
              markingPaidId === item.id && styles.paidButtonDisabled,
            ]}
            disabled={markingPaidId === item.id}
            onPress={() => handleMarkAsPaid(item.id)}>
            {markingPaidId === item.id ? (
              <ActivityIndicator color={colors.textLight} size="small" />
            ) : (
              <Text style={styles.paidButtonText}>{t('reminders.markPaid')}</Text>
            )}
          </Pressable>
        ) : null}
      </Pressable>
    );
  };

  return (
    <MainContainer>
      <View style={styles.content}>
        <Text style={styles.subtitle}>{t('reminders.subtitle')}</Text>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : reminders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{t('reminders.emptyTitle')}</Text>
            <Text style={styles.emptyText}>{t('reminders.emptyDescription')}</Text>
          </View>
        ) : (
          <FlatList
            data={reminders}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={renderItem}
          />
        )}
      </View>
    </MainContainer>
  );
};

export default RemindersScreen;
