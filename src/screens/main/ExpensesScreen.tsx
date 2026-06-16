import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {CompositeNavigationProp} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import CustomButton from '../../components/CustomButton';
import AppHeader from '../../components/AppHeader';
import EmptyListMessage from '../../components/EmptyListMessage';
import ExpenseCard from '../../components/ExpenseCard';
import MainContainer from '../../components/MainContainer';
import {ExpenseStackParamList} from '../../navigation/ExpenseStackNavigator';
import {TabParamList} from '../../navigation/TabNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {deleteBudgetItem, fetchBudgetItems} from '../../redux/slices/budgetSlice';
import useTheme from '../../hooks/useTheme';
import {getExpenseDisplayTitle} from '../../utils/categoryLabel';
import {BudgetItem} from '../../redux/types';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';

type Nav = CompositeNavigationProp<
  NativeStackNavigationProp<ExpenseStackParamList, 'ExpensesList'>,
  BottomTabNavigationProp<TabParamList>
>;

const ExpensesScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<Nav>();
  const {user} = useAppSelector(state => state.auth);
  const {items, loading} = useAppSelector(state => state.budget);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const expenseItems = useMemo(
    () => items.filter(item => item.type === TRANSACTION_TYPES.EXPENSE),
    [items],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {flex: 1, paddingHorizontal: scale(16)},
        header: {marginBottom: verticalScale(16)},
        actionRow: {
          flexDirection: 'row',
          gap: scale(10),
        },
        actionButton: {flex: 1},
        loadingRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(8),
          marginBottom: verticalScale(8),
        },
        loadingWrap: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: verticalScale(12),
        },
        loadingText: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
        },
      }),
    [colors],
  );

  useFocusEffect(
    useCallback(() => {
      if (user?.uid) {
        dispatch(fetchBudgetItems(user.uid));
      }
    }, [dispatch, user?.uid]),
  );

  const handleDelete = (item: BudgetItem) => {
    if (!user?.uid) {
      return;
    }

    Alert.alert(t('expenses.deleteTitle'), t('expenses.deleteConfirm'), [
      {text: t('common.cancel'), style: 'cancel'},
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          setDeletingId(item.id);
          try {
            await dispatch(
              deleteBudgetItem({userId: user.uid, itemId: item.id}),
            ).unwrap();
            showMessage({
              message: t('common.success'),
              description: t('expenses.deleteSuccess'),
              type: 'success',
            });
          } catch (error) {
            showMessage({
              message: t('common.error'),
              description: String(error),
              type: 'danger',
            });
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  if (loading && expenseItems.length === 0) {
    return (
      <MainContainer>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </MainContainer>
    );
  }

  return (
    <MainContainer>
      <AppHeader title={t('expenses.title')} subtitle={t('expenses.subtitle')} />
      <View style={styles.content}>
        <View style={styles.header}>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>{t('common.loading')}</Text>
            </View>
          ) : null}
          <View style={styles.actionRow}>
            <CustomButton
              title={t('expenses.addNew')}
              onPress={() => navigation.navigate('AddExpense')}
              style={styles.actionButton}
            />
            <CustomButton
              title={t('expenses.addIncome')}
              variant="outline"
              onPress={() => navigation.navigate('AddIncome')}
              style={styles.actionButton}
            />
          </View>
        </View>

        <FlatList
          data={expenseItems}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: verticalScale(100)}}
          ListEmptyComponent={
            <EmptyListMessage
              title={t('expenses.emptyTitle')}
              description={t('expenses.emptyText')}
              icon="wallet-outline"
            />
          }
          renderItem={({item}) => (
            <ExpenseCard
              item={item}
              t={t}
              language={i18n.language}
              onPress={() =>
                navigation.navigate('ExpenseDetail', {
                  expenseId: item.id,
                  title: getExpenseDisplayTitle(item.title, item.category, t),
                })
              }
              onDelete={
                deletingId === item.id
                  ? undefined
                  : () => handleDelete(item)
              }
            />
          )}
        />
      </View>
    </MainContainer>
  );
};

export default ExpensesScreen;
