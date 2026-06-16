import React, {useEffect, useMemo, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useRoute} from '@react-navigation/native';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import CustomButton from '../../components/CustomButton';
import InfoBadge from '../../components/InfoBadge';
import LoadingView from '../../components/LoadingView';
import LocationPreview from '../../components/LocationPreview';
import MainContainer from '../../components/MainContainer';
import PhotoPreviewCard from '../../components/PhotoPreviewCard';
import useTheme from '../../hooks/useTheme';
import {ExpenseStackParamList} from '../../navigation/ExpenseStackNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {deleteBudgetItem, fetchBudgetItems} from '../../redux/slices/budgetSlice';
import {BudgetItem} from '../../redux/types';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {getCategoryLabel, getExpenseDisplayTitle} from '../../utils/categoryLabel';
import formatCurrency from '../../utils/formatCurrency';

type Props = NativeStackScreenProps<ExpenseStackParamList, 'ExpenseDetail'>;

const ExpenseDetailScreen = ({navigation}: Props) => {
  const route = useRoute<Props['route']>();
  const {expenseId, title: routeTitle} = route.params;
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const [item, setItem] = useState<BudgetItem | null>(null);
  const [loading, setLoading] = useState(true);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
          paddingBottom: verticalScale(40),
        },
        title: {
          fontSize: moderateScale(24),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        amount: {
          fontSize: moderateScale(28),
          fontWeight: '700',
          color: colors.primary,
          marginBottom: verticalScale(16),
        },
        row: {marginBottom: verticalScale(12)},
        label: {
          fontSize: moderateScale(12),
          color: colors.textMuted,
          marginBottom: verticalScale(4),
        },
        value: {
          fontSize: moderateScale(16),
          color: colors.textPrimary,
        },
        routeMeta: {
          fontSize: moderateScale(12),
          color: colors.textMuted,
          marginBottom: verticalScale(12),
        },
        section: {marginTop: verticalScale(16)},
        actions: {gap: verticalScale(10), marginTop: verticalScale(24)},
      }),
    [colors],
  );

  useEffect(() => {
    const load = async () => {
      if (!user?.uid) {
        return;
      }
      const data = await DatabaseSyncService.readItem(user.uid, expenseId);
      setItem(data);
      setLoading(false);
    };
    load();
  }, [expenseId, user?.uid]);

  const handleDelete = () => {
    if (!user?.uid || !item) {
      return;
    }

    Alert.alert(t('expenses.deleteTitle'), t('expenses.deleteConfirm'), [
      {text: t('common.cancel'), style: 'cancel'},
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await dispatch(
            deleteBudgetItem({userId: user.uid, itemId: item.id}),
          ).unwrap();
          showMessage({message: t('common.success'), type: 'success'});
          navigation.navigate('ExpensesList');
        },
      },
    ]);
  };

  if (loading) {
    return (
      <MainContainer>
        <LoadingView message={t('common.loading')} />
      </MainContainer>
    );
  }

  if (!item) {
    return (
      <MainContainer>
        <Text style={{padding: 20}}>{t('expenses.notFound')}</Text>
      </MainContainer>
    );
  }

  return (
    <MainContainer edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.routeMeta}>
          {t('expenses.routeExpenseId')}: {expenseId}
        </Text>
        {routeTitle ? (
          <Text style={styles.routeMeta}>
            {t('expenses.routeTitle')}: {routeTitle}
          </Text>
        ) : null}
        <Text style={styles.title}>
          {getExpenseDisplayTitle(item.title, item.category, t)}
        </Text>
        <Text style={styles.amount}>
          {item.type === 'income' ? '+' : '-'}
          {formatCurrency(item.amount, i18n.language)}
        </Text>

        <InfoBadge
          label={
            item.type === 'income'
              ? t('expenses.income')
              : t('expenses.expense')
          }
          tone={item.type === 'income' ? 'success' : 'warning'}
        />

        <View style={styles.row}>
          <Text style={styles.label}>{t('expenses.category')}</Text>
          <Text style={styles.value}>{getCategoryLabel(item.category, t)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>{t('expenses.date')}</Text>
          <Text style={styles.value}>{item.date}</Text>
        </View>
        {item.note ? (
          <View style={styles.row}>
            <Text style={styles.label}>{t('expenses.note')}</Text>
            <Text style={styles.value}>{item.note}</Text>
          </View>
        ) : null}

        {item.photoUri ? (
          <View style={styles.section}>
            <Text style={styles.label}>{t('expenses.photo')}</Text>
            <PhotoPreviewCard uri={item.photoUri} placeholder="" />
          </View>
        ) : null}

        {item.location ? (
          <View style={styles.section}>
            <Text style={styles.label}>{t('expenses.location')}</Text>
            <LocationPreview location={item.location} />
          </View>
        ) : null}

        <View style={styles.actions}>
          <CustomButton
            title={t('expenses.editExpense')}
            onPress={() =>
              navigation.navigate('EditExpense', {expenseId: item.id})
            }
          />
          <CustomButton
            title={t('common.delete')}
            variant="danger"
            onPress={handleDelete}
          />
        </View>
      </ScrollView>
    </MainContainer>
  );
};

export default ExpenseDetailScreen;
