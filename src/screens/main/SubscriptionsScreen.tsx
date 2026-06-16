import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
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
import SubscriptionCard from '../../components/SubscriptionCard';
import useTheme from '../../hooks/useTheme';
import {useAppSelector} from '../../redux/hooks';
import {subscriptionService} from '../../services/database/subscriptionSyncService';
import {Subscription} from '../../redux/types';
import {createSubscriptionSchema} from '../../utils/validators';

type SubscriptionFormValues = {
  name: string;
  price?: number;
  renewalDate: string;
  isActive: boolean;
};

const SubscriptionsScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [items, setItems] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const schema = useMemo(() => createSubscriptionSchema(), [i18n.language]);

  const {control, handleSubmit, reset, formState: {errors}} = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      price: undefined,
      renewalDate: new Date().toISOString().slice(0, 10),
      isActive: true,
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
      setItems(await subscriptionService.readAll(user.uid));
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

  const onSubmit = async (values: SubscriptionFormValues) => {
    if (!user?.uid) return;
    try {
      await subscriptionService.create(user.uid, values);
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

  const handleDelete = (item: Subscription) => {
    if (!user?.uid) return;
    Alert.alert(t('subscriptions.deleteTitle'), t('subscriptions.deleteConfirm'), [
      {text: t('common.cancel'), style: 'cancel'},
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await subscriptionService.remove(user.uid, item.id);
            load();
          } catch (error) {
            showMessage({
              message: t('common.error'),
              description: String(error),
              type: 'danger',
            });
          }
        },
      },
    ]);
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {flex: 1, padding: scale(16)},
        form: {marginBottom: verticalScale(16), gap: verticalScale(8)},
        switchRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginVertical: verticalScale(8),
        },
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
      <AppHeader
        title={t('subscriptions.title')}
        subtitle={t('subscriptions.subtitle')}
      />
      <View style={styles.content}>
        <CustomButton
          title={showForm ? t('common.cancel') : t('subscriptions.add')}
          onPress={() => setShowForm(!showForm)}
        />
        {showForm ? (
          <View style={styles.form}>
            <Controller
              control={control}
              name="name"
              render={({field}) => (
                <AuthTextInput
                  label={t('subscriptions.name')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="price"
              render={({field}) => (
                <AuthTextInput
                  label={t('subscriptions.price')}
                  keyboardType="decimal-pad"
                  value={field.value ? String(field.value) : ''}
                  onChangeText={v => field.onChange(v ? Number(v) : undefined)}
                  error={errors.price?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="renewalDate"
              render={({field}) => (
                <ExpenseDatePicker
                  label={t('subscriptions.renewal')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.renewalDate?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="isActive"
              render={({field}) => (
                <View style={styles.switchRow}>
                  <Text style={{color: colors.textPrimary}}>
                    {t('subscriptions.active')}
                  </Text>
                  <Switch value={field.value} onValueChange={field.onChange} />
                </View>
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
              title={t('subscriptions.emptyTitle')}
              description={t('subscriptions.emptyText')}
            />
          }
          renderItem={({item}) => (
            <SubscriptionCard
              item={item}
              t={t}
              language={i18n.language}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      </View>
    </MainContainer>
  );
};

export default SubscriptionsScreen;
