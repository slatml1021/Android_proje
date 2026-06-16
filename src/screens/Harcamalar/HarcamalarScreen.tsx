import React, {useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import MainContainer from '../../components/MainContainer';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';
import useTheme from '../../hooks/useTheme';
import {HarcamalarStackParamList} from '../../navigation/HarcamalarNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {fetchBudgetItems} from '../../redux/slices/budgetSlice';
import {BudgetItem} from '../../redux/types';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {getAllBudgetItems} from '../../services/database/sqliteDatabase';
import {getCategoryLabel} from '../../utils/categoryLabel';

type NavigationProp = NativeStackNavigationProp<
  HarcamalarStackParamList,
  'HarcamalarList'
>;

const HarcamalarScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavigationProp>();
  const {user} = useAppSelector(state => state.auth);
  const [expenses, setExpenses] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          flex: 1,
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
        },
        headerRow: {
          marginBottom: verticalScale(16),
        },
        headerText: {
          marginBottom: verticalScale(12),
        },
        title: {
          fontSize: moderateScale(26),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(6),
        },
        subtitle: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          lineHeight: moderateScale(20),
        },
        actionRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: scale(8),
        },
        plannedButton: {
          backgroundColor: colors.primaryLight,
          borderRadius: scale(20),
          paddingHorizontal: scale(14),
          paddingVertical: verticalScale(10),
          borderWidth: 1,
          borderColor: colors.primary,
        },
        plannedButtonText: {
          color: colors.primary,
          fontSize: moderateScale(12),
          fontWeight: '700',
        },
        reminderButton: {
          backgroundColor: colors.warningLight,
          borderRadius: scale(20),
          paddingHorizontal: scale(14),
          paddingVertical: verticalScale(10),
          borderWidth: 1,
          borderColor: colors.warning,
        },
        reminderButtonText: {
          color: colors.warning,
          fontSize: moderateScale(12),
          fontWeight: '700',
        },
        addButton: {
          backgroundColor: colors.primary,
          borderRadius: scale(20),
          paddingHorizontal: scale(16),
          paddingVertical: verticalScale(10),
        },
        addButtonText: {
          color: colors.textLight,
          fontSize: moderateScale(13),
          fontWeight: '700',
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
          marginBottom: verticalScale(10),
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        itemPressable: {
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
        },
        itemInfo: {
          flex: 1,
          paddingRight: scale(12),
        },
        itemTitle: {
          fontSize: moderateScale(16),
          fontWeight: '600',
          color: colors.textPrimary,
        },
        itemMeta: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        itemAmount: {
          fontSize: moderateScale(16),
          fontWeight: '700',
        },
        incomeAmount: {
          color: colors.incomeGreen,
        },
        expenseAmount: {
          color: colors.expenseRed,
        },
        deleteButton: {
          marginLeft: scale(8),
          padding: scale(8),
          borderRadius: scale(8),
          backgroundColor: colors.errorLight,
        },
        deleteIcon: {
          fontSize: moderateScale(16),
        },
        deleteLabel: {
          fontSize: moderateScale(11),
          fontWeight: '700',
          color: colors.error,
          marginTop: verticalScale(2),
        },
      }),
    [colors],
  );

  const formatDate = (value: string) => {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString(i18n.language === 'tr' ? 'tr-TR' : 'en-US');
  };

  const loadExpensesFromSQLite = React.useCallback(() => {
    if (!user?.uid) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const items = getAllBudgetItems(user.uid).filter(
        item => item.type === TRANSACTION_TYPES.EXPENSE,
      );
      setExpenses(items);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  React.useEffect(() => {
    loadExpensesFromSQLite();
  }, [loadExpensesFromSQLite]);

  useFocusEffect(
    React.useCallback(() => {
      loadExpensesFromSQLite();
    }, [loadExpensesFromSQLite]),
  );

  const handleEditItem = (item: BudgetItem) => {
    navigation.navigate('AddExpense', {editItem: item});
  };

  const handleDeleteItem = (item: BudgetItem) => {
    if (!user?.uid) {
      return;
    }

    Alert.alert(t('expenses.delete'), t('expenses.deleteConfirm', {name: getCategoryLabel(item.category, t)}), [
      {text: t('common.cancel'), style: 'cancel'},
      {
        text: t('expenses.delete'),
        style: 'destructive',
        onPress: async () => {
          setDeletingId(item.id);

          try {
            await DatabaseSyncService.deleteBudgetData(user.uid, item.id);
            setExpenses(current =>
              current.filter(expense => expense.id !== item.id),
            );
            dispatch(fetchBudgetItems(user.uid));

            showMessage({
              message: t('common.success'),
              description: t('expenses.deleteSuccessDescription'),
              type: 'success',
              backgroundColor: colors.success,
              color: colors.textLight,
            });
          } catch (error) {
            showMessage({
              message: t('common.error'),
              description:
                error instanceof Error
                  ? error.message
                  : t('expenses.deleteFailed'),
              type: 'danger',
              backgroundColor: colors.error,
              color: colors.textLight,
            });
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <MainContainer>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{t('expenses.title')}</Text>
            <Text style={styles.subtitle}>{t('expenses.subtitle')}</Text>
          </View>
          <View style={styles.actionRow}>
            <Pressable
              style={styles.plannedButton}
              onPress={() => navigation.navigate('PlannedExpenses')}>
              <Text style={styles.plannedButtonText}>
                🎯 {t('plannedExpenses.shortTitle')}
              </Text>
            </Pressable>
            <Pressable
              style={styles.reminderButton}
              onPress={() => navigation.navigate('Reminders')}>
              <Text style={styles.reminderButtonText}>
                🔔 {t('reminders.shortTitle')}
              </Text>
            </Pressable>
            <Pressable
              style={styles.addButton}
              onPress={() => navigation.navigate('AddExpense')}>
              <Text style={styles.addButtonText}>
                + {t('expenses.addButton')}
              </Text>
            </Pressable>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : expenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{t('expenses.emptyTitle')}</Text>
            <Text style={styles.emptyText}>{t('expenses.emptyDescription')}</Text>
          </View>
        ) : (
          <FlatList
            data={expenses}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({item}) => (
              <View style={styles.listItem}>
                <Pressable
                  style={styles.itemPressable}
                  onPress={() => handleEditItem(item)}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle}>
                      {getCategoryLabel(item.category, t)}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {formatDate(item.date)}
                      {item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.itemAmount,
                      item.type === TRANSACTION_TYPES.INCOME
                        ? styles.incomeAmount
                        : styles.expenseAmount,
                    ]}>
                    {item.type === TRANSACTION_TYPES.INCOME ? '+' : '-'}
                    {Number(item.amount).toLocaleString(
                      i18n.language === 'tr' ? 'tr-TR' : 'en-US',
                      {
                        style: 'currency',
                        currency: 'TRY',
                        minimumFractionDigits: 2,
                      },
                    )}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => handleDeleteItem(item)}
                  disabled={deletingId === item.id}>
                  {deletingId === item.id ? (
                    <ActivityIndicator size="small" color={colors.error} />
                  ) : (
                    <>
                      <Text style={styles.deleteIcon}>🗑️</Text>
                      <Text style={styles.deleteLabel}>{t('expenses.delete')}</Text>
                    </>
                  )}
                </Pressable>
              </View>
            )}
          />
        )}
      </View>
    </MainContainer>
  );
};

export default HarcamalarScreen;
