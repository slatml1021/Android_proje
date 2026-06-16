import React, {useMemo, useState} from 'react';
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
import ExpenseDatePicker from '../../components/ExpenseDatePicker';
import MainContainer from '../../components/MainContainer';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';
import useTheme from '../../hooks/useTheme';
import {HomeStackParamList} from '../../navigation/HomeStackNavigator';
import {ExpenseStackParamList} from '../../navigation/ExpenseStackNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {fetchBudgetItems} from '../../redux/slices/budgetSlice';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';
import {
  createIncomeSchema,
  IncomeFormValues,
} from '../../validation/schemaFactories';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'AddIncome'>
  | NativeStackScreenProps<ExpenseStackParamList, 'AddIncome'>;

const getTodayIsoDate = () => new Date().toISOString().slice(0, 10);

const AddIncomeScreen = ({navigation}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const [submitting, setSubmitting] = useState(false);
  const incomeSchema = useMemo(() => createIncomeSchema(), [i18n.language]);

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
  } = useForm<IncomeFormValues>({
    resolver: yupResolver(incomeSchema),
    defaultValues: {
      amount: undefined,
      category: '',
      date: getTodayIsoDate(),
      note: '',
    },
  });

  const onSubmit = async (values: IncomeFormValues) => {
    if (!user?.uid) {
      return;
    }

    setSubmitting(true);
    try {
      await DatabaseSyncService.addBudgetData(user.uid, {
        type: TRANSACTION_TYPES.INCOME,
        amount: values.amount,
        category: values.category,
        date: values.date,
        note: values.note?.trim() ?? '',
        title: '',
      });

      dispatch(fetchBudgetItems(user.uid));
      showMessage({
        message: t('common.success'),
        description: t('income.saveSuccess'),
        type: 'success',
      });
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
          <Text style={styles.subtitle}>{t('income.addSubtitle')}</Text>

          <Controller
            control={control}
            name="amount"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('income.amount')}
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
                label={t('income.category')}
                value={value}
                onChange={onChange}
                error={errors.category?.message}
                categoryType="income"
              />
            )}
          />
          <Controller
            control={control}
            name="date"
            render={({field: {onChange, value}}) => (
              <ExpenseDatePicker
                label={t('income.date')}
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
                placeholder={t('income.notePlaceholder')}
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
              title={t('income.save')}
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

export default AddIncomeScreen;
