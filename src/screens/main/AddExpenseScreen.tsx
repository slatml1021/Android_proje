import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AuthTextInput from '../../components/AuthTextInput';
import CategoryDropdown from '../../components/CategoryDropdown';
import CustomButton from '../../components/CustomButton';
import ExpenseAttachmentSection, {
  ExpenseLocation,
} from '../../components/ExpenseAttachmentSection';
import ExpenseDatePicker from '../../components/ExpenseDatePicker';
import MainContainer from '../../components/MainContainer';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';
import useTheme from '../../hooks/useTheme';
import {ExpenseStackParamList} from '../../navigation/ExpenseStackNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {fetchBudgetItems} from '../../redux/slices/budgetSlice';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {checkAndSendBudgetAlert} from '../../utils/notificationUtils';
import {
  createExpenseSchema,
  ExpenseFormValues,
} from '../../validation/schemaFactories';

type Props = NativeStackScreenProps<ExpenseStackParamList, 'AddExpense'>;

const getTodayIsoDate = () => new Date().toISOString().slice(0, 10);

const AddExpenseScreen = ({navigation, route}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const [submitting, setSubmitting] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<ExpenseLocation | null>(null);
  const expenseSchema = useMemo(() => createExpenseSchema(), [i18n.language]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: {flex: 1},
        scrollContent: {
          flexGrow: 1,
          paddingHorizontal: scale(24),
          paddingTop: verticalScale(16),
          paddingBottom: verticalScale(24),
        },
        subtitle: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          marginBottom: verticalScale(20),
        },
        noteInput: {minHeight: verticalScale(90), textAlignVertical: 'top'},
        actions: {flexDirection: 'row', gap: scale(12), marginTop: verticalScale(8)},
      }),
    [colors],
  );

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<ExpenseFormValues>({
    resolver: yupResolver(expenseSchema),
    defaultValues: {
      amount: undefined,
      category: '',
      date: getTodayIsoDate(),
      note: '',
    },
  });

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
      navigation.setParams({selectedLocation: undefined});
    }
  }, [navigation, route.params?.selectedLocation]);

  const onSubmit = async (values: ExpenseFormValues) => {
    if (!user?.uid) {
      return;
    }

    setSubmitting(true);
    try {
      await DatabaseSyncService.addBudgetData(user.uid, {
        type: TRANSACTION_TYPES.EXPENSE,
        amount: values.amount,
        category: values.category,
        date: values.date,
        note: values.note?.trim() ?? '',
        title: '',
        photoUri,
        location,
      });

      await checkAndSendBudgetAlert({
        userId: user.uid,
        expenseAmount: values.amount,
        t,
      });

      dispatch(fetchBudgetItems(user.uid));
      showMessage({message: t('common.success'), type: 'success'});
      navigation.goBack();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: String(error),
        type: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainContainer edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.subtitle}>{t('expenses.addExpenseSubtitle')}</Text>

          <ExpenseAttachmentSection
            photoUri={photoUri}
            location={location}
            onPhotoChange={setPhotoUri}
            onLocationChange={setLocation}
          />

          <Controller
            control={control}
            name="amount"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('expenses.amount')}
                placeholder={t('expenses.amountPlaceholder')}
                keyboardType="decimal-pad"
                onBlur={onBlur}
                onChangeText={text => {
                  const parsed = text.replace(',', '.');
                  onChange(parsed === '' ? undefined : Number(parsed));
                }}
                value={value !== undefined ? String(value) : ''}
                error={errors.amount?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="category"
            render={({field: {onChange, value}}) => (
              <CategoryDropdown
                label={t('expenses.category')}
                value={value}
                onChange={onChange}
                error={errors.category?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="date"
            render={({field: {onChange, value}}) => (
              <ExpenseDatePicker
                label={t('expenses.date')}
                value={value}
                onChange={onChange}
                error={errors.date?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="note"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('expenses.note')}
                placeholder={t('expenses.notePlaceholder')}
                multiline
                style={styles.noteInput}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.note?.message}
              />
            )}
          />

          <View style={styles.actions}>
            <CustomButton
              title={t('common.cancel')}
              variant="outline"
              onPress={() => navigation.goBack()}
              style={{flex: 1}}
            />
            <CustomButton
              title={t('common.save')}
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              style={{flex: 1}}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

export default AddExpenseScreen;
