import React, {useCallback, useMemo, useState} from 'react';
import {ActivityIndicator, FlatList, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AuthTextInput from '../../components/AuthTextInput';
import CustomButton from '../../components/CustomButton';
import EmptyListMessage from '../../components/EmptyListMessage';
import ExpenseDatePicker from '../../components/ExpenseDatePicker';
import MainContainer from '../../components/MainContainer';
import AppHeader from '../../components/AppHeader';
import PaymentCard from '../../components/PaymentCard';
import useTheme from '../../hooks/useTheme';
import {useAppSelector} from '../../redux/hooks';
import {plannedPaymentService} from '../../services/database/subscriptionSyncService';
import {PlannedPayment} from '../../redux/types';
import {createPlannedPaymentSchema} from '../../utils/validators';

type PaymentFormValues = {
  title: string;
  amount?: number;
  dueDate: string;
  isPaid: boolean;
};

const PlannedPaymentsScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [items, setItems] = useState<PlannedPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const schema = useMemo(() => createPlannedPaymentSchema(), [i18n.language]);

  const {control, handleSubmit, reset, formState: {errors}} = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      amount: undefined,
      dueDate: new Date().toISOString().slice(0, 10),
      isPaid: false,
    },
  });

  const load = useCallback(async () => {
    if (!user?.uid) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await plannedPaymentService.readAll(user.uid);
      setItems(data);
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: String(error),
        type: 'danger',
      });
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [t, user?.uid]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onSubmit = async (values: PaymentFormValues) => {
    if (!user?.uid) return;
    try {
      await plannedPaymentService.create(user.uid, values);
      reset();
      setShowForm(false);
      showMessage({message: t('common.success'), type: 'success'});
      load();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: String(error),
        type: 'danger',
      });
    }
  };

  const markPaid = async (item: PlannedPayment) => {
    if (!user?.uid) return;
    try {
      await plannedPaymentService.update(user.uid, item.id, {isPaid: true});
      showMessage({message: t('payments.markedPaid'), type: 'success'});
      load();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: String(error),
        type: 'danger',
      });
    }
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {flex: 1, padding: scale(16)},
        form: {marginBottom: verticalScale(16), gap: verticalScale(8)},
        loadingWrap: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        list: {flex: 1},
      }),
    [colors],
  );

  if (loading) {
    return (
      <MainContainer>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </MainContainer>
    );
  }

  return (
    <MainContainer>
      <AppHeader title={t('payments.title')} subtitle={t('payments.subtitle')} />
      <View style={styles.content}>
        <CustomButton
          title={showForm ? t('common.cancel') : t('payments.add')}
          onPress={() => setShowForm(!showForm)}
        />
        {showForm ? (
          <View style={styles.form}>
            <Controller
              control={control}
              name="title"
              render={({field}) => (
                <AuthTextInput
                  label={t('payments.name')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.title?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="amount"
              render={({field}) => (
                <AuthTextInput
                  label={t('payments.amount')}
                  keyboardType="decimal-pad"
                  value={field.value ? String(field.value) : ''}
                  onChangeText={v => field.onChange(v ? Number(v) : undefined)}
                  error={errors.amount?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="dueDate"
              render={({field}) => (
                <ExpenseDatePicker
                  label={t('payments.dueDate')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.dueDate?.message}
                />
              )}
            />
            <CustomButton title={t('common.save')} onPress={handleSubmit(onSubmit)} />
          </View>
        ) : null}
        <FlatList
          style={styles.list}
          data={items}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: verticalScale(100)}}
          ListEmptyComponent={
            <EmptyListMessage
              title={t('payments.emptyTitle')}
              description={t('payments.emptyText')}
            />
          }
          renderItem={({item}) => (
            <PaymentCard
              item={item}
              t={t}
              language={i18n.language}
              onMarkPaid={() => markPaid(item)}
            />
          )}
        />
      </View>
    </MainContainer>
  );
};

export default PlannedPaymentsScreen;
