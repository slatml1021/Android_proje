import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import ExpenseDatePicker from '../../components/ExpenseDatePicker';
import MainContainer from '../../components/MainContainer';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';
import useTheme from '../../hooks/useTheme';
import {HarcamalarStackParamList} from '../../navigation/HarcamalarNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {fetchBudgetItems} from '../../redux/slices/budgetSlice';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {checkAndSendBudgetAlert} from '../../utils/notificationUtils';
import {
  createExpenseSchema,
  ExpenseFormValues,
} from '../../validation/schemaFactories';

type Props = NativeStackScreenProps<HarcamalarStackParamList, 'AddExpense'>;

const getTodayIsoDate = () => new Date().toISOString().slice(0, 10);

const AddExpenseScreen = ({navigation, route}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const editItem = route.params?.editItem;
  const isEditMode = Boolean(editItem);
  const [submitting, setSubmitting] = useState(false);
  const expenseSchema = useMemo(() => createExpenseSchema(), [i18n.language]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: {
          flex: 1,
        },
        scrollContent: {
          flexGrow: 1,
          paddingHorizontal: scale(24),
          paddingTop: verticalScale(24),
          paddingBottom: verticalScale(24),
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
        noteInput: {
          minHeight: verticalScale(90),
          textAlignVertical: 'top',
        },
        actions: {
          flexDirection: 'row',
          gap: scale(12),
          marginTop: verticalScale(8),
        },
        primaryButton: {
          flex: 1,
          backgroundColor: colors.primary,
          borderRadius: scale(12),
          paddingVertical: verticalScale(14),
          alignItems: 'center',
        },
        secondaryButton: {
          flex: 1,
          backgroundColor: colors.surface,
          borderRadius: scale(12),
          paddingVertical: verticalScale(14),
          alignItems: 'center',
          borderWidth: 1,
          borderColor: colors.border,
        },
        buttonDisabled: {
          opacity: 0.7,
        },
        primaryButtonText: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textLight,
        },
        secondaryButtonText: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textPrimary,
        },
      }),
    [colors],
  );

  const {
    control,
    handleSubmit,
    reset,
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
    if (editItem) {
      reset({
        amount: Number(editItem.amount),
        category: editItem.category,
        date: editItem.date || getTodayIsoDate(),
        note: editItem.note ?? '',
      });
    }
  }, [editItem, reset]);

  const onSubmit = async (values: ExpenseFormValues) => {
    if (!user?.uid) {
      showMessage({
        message: t('common.error'),
        description: t('expenses.loginRequired'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        type: TRANSACTION_TYPES.EXPENSE,
        amount: values.amount,
        category: values.category,
        date: values.date,
        note: values.note?.trim() ?? '',
        title: '',
      };

      if (isEditMode && editItem) {
        await DatabaseSyncService.updateItem(user.uid, editItem.id, payload);
      } else {
        await DatabaseSyncService.addBudgetData(user.uid, payload);

        await checkAndSendBudgetAlert({
          userId: user.uid,
          expenseAmount: values.amount,
          t,
        });
      }

      dispatch(fetchBudgetItems(user.uid));

      showMessage({
        message: t('common.success'),
        description: isEditMode
          ? t('expenses.updateSuccessDescription')
          : t('expenses.saveSuccessDescription'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });

      navigation.goBack();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error ? error.message : t('expenses.saveFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainContainer edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {isEditMode ? t('expenses.editTitle') : t('expenses.addTitle')}
          </Text>
          <Text style={styles.subtitle}>
            {isEditMode ? t('expenses.editSubtitle') : t('expenses.addExpenseSubtitle')}
          </Text>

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
                value={value !== undefined && value !== null ? String(value) : ''}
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
                numberOfLines={3}
                style={styles.noteInput}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.note?.message}
              />
            )}
          />

          <View style={styles.actions}>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => navigation.goBack()}
              disabled={submitting}>
              <Text style={styles.secondaryButtonText}>{t('common.cancel')}</Text>
            </Pressable>

            <Pressable
              style={[styles.primaryButton, submitting && styles.buttonDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color={colors.textLight} />
              ) : (
                <Text style={styles.primaryButtonText}>{t('common.save')}</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

export default AddExpenseScreen;
